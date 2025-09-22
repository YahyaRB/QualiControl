package rb.richebois.AppQualite.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtDecoders;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.Collections;

@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(
		securedEnabled = true,
		jsr250Enabled = true,
		prePostEnabled = true)
public class WebSecurityConfig {

	// CORRECTION : Utiliser @Lazy pour éviter la dépendance circulaire
	@Autowired
	@Lazy
	private CustomJwtAuthenticationConverter customJwtAuthenticationConverter;

	// Configuration Keycloak
	@Value("${keycloak.admin.server-url:http://192.168.77.21:8081}")
	private String keycloakServerUrl;

	@Value("${keycloak.admin.realm:RB-realm}")
	private String keycloakRealm;

	@Value("${cors.allowed-origins:http://localhost:4200}")
	private String allowedOrigins;

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
		http
				.cors().configurationSource(corsConfigurationSource())
				.and()
				.csrf().disable()
				.sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS)
				.and()
				.authorizeRequests()

				// Routes publiques (sans authentification)
				.antMatchers(
						"/",
						"/index.html",
						"/APPQUALITE_DEV/**",
						"/QualiControl/**",
						"/static/**",
						"/assets/**",
						"/*.js",
						"/*.css",
						"/*.ico",
						"/runtime.*.js",
						"/polyfills.*.js",
						"/main.*.js",
						"/styles.*.css",
						"/actuator/health",
						"/api/auth/health",
						"/v3/api-docs/**",
						"/swagger-ui/**",
						"/swagger-ui.html"
				).permitAll()

				// Routes API - authentification requise
				.antMatchers("/api/auth/login", "/api/auth/sync", "/api/auth/user-info", "/api/auth/logout").authenticated()
				.antMatchers("/api/admin/**").hasRole("ADMIN")
				.antMatchers("/api/qualite/**").authenticated()
				.antMatchers("/api/**").authenticated()
				.anyRequest().authenticated()
				.and()

				// Configuration OAuth2 Resource Server avec Keycloak
				.oauth2ResourceServer(oauth2 -> oauth2
						.jwt(jwt -> jwt
								.jwtAuthenticationConverter(customJwtAuthenticationConverter)
								.decoder(jwtDecoder())
						)
				)
				.exceptionHandling()
				.authenticationEntryPoint((request, response, authException) -> {
					System.err.println("Erreur d'authentification: " + authException.getMessage());
					response.setStatus(401);
					response.setContentType("application/json;charset=UTF-8");
					response.getWriter().write(String.format(
							"{\"error\":\"Authentication required\",\"message\":\"%s\",\"path\":\"%s\"}",
							authException.getMessage(),
							request.getRequestURI()
					));
				})
				.accessDeniedHandler((request, response, accessDeniedException) -> {
					System.err.println("Accès refusé: " + accessDeniedException.getMessage());
					response.setStatus(403);
					response.setContentType("application/json;charset=UTF-8");
					response.getWriter().write(String.format(
							"{\"error\":\"Access denied\",\"message\":\"Insufficient permissions\",\"path\":\"%s\"}",
							request.getRequestURI()
					));
				});

		// Headers de sécurité
		http.headers()
				.contentTypeOptions().disable()
				.frameOptions().sameOrigin();

		return http.build();
	}

	@Bean
	public JwtDecoder jwtDecoder() {
		String issuerUri = keycloakServerUrl + "/realms/" + keycloakRealm;

		try {
			JwtDecoder decoder = JwtDecoders.fromIssuerLocation(issuerUri);
			System.out.println("JwtDecoder configuré avec succès pour: " + issuerUri);
			return decoder;
		} catch (Exception e) {
			try {
				String jwkSetUri = issuerUri + "/protocol/openid-connect/certs";
				System.out.println("Fallback sur JWK Set URI: " + jwkSetUri);

				NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(jwkSetUri)
						.jwsAlgorithm(org.springframework.security.oauth2.jose.jws.SignatureAlgorithm.RS256)
						.build();

				return decoder;
			} catch (Exception ex) {
				System.err.println("Impossible de configurer JwtDecoder. Vérifiez que Keycloak est démarré sur " + keycloakServerUrl);
				throw new RuntimeException("Impossible de configurer JwtDecoder", ex);
			}
		}
	}

	@Bean
	public JwtAuthenticationProvider jwtAuthenticationProvider() {
		try {
			JwtAuthenticationProvider provider = new JwtAuthenticationProvider(jwtDecoder());
			provider.setJwtAuthenticationConverter(customJwtAuthenticationConverter);
			return provider;
		} catch (Exception e) {
			throw new RuntimeException("Impossible de configurer JwtAuthenticationProvider", e);
		}
	}

	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
		return config.getAuthenticationManager();
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration configuration = new CorsConfiguration();

		// Support multi-origines depuis configuration
		if (allowedOrigins.contains(",")) {
			configuration.setAllowedOriginPatterns(Arrays.asList(allowedOrigins.split(",")));
		} else {
			configuration.setAllowedOriginPatterns(Collections.singletonList(allowedOrigins));
		}

		configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

		// CORRECTION CORS : Spécifier explicitement les headers au lieu de "*"
		configuration.setAllowedHeaders(Arrays.asList(
				"Content-Type",
				"Authorization",
				"X-Requested-With",
				"Accept",
				"Origin",
				"Access-Control-Request-Method",
				"Access-Control-Request-Headers"
		));

		configuration.setAllowCredentials(true);
		configuration.setMaxAge(3600L);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", configuration);
		return source;
	}
}