package rb.richebois.AppQualite;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import rb.richebois.AppQualite.config.GlobalVariableConfig;

@RequiredArgsConstructor
@EnableJpaAuditing
@EnableConfigurationProperties(GlobalVariableConfig.class)
@SpringBootApplication
public class AppQualiteApplication  extends SpringBootServletInitializer implements CommandLineRunner {
	@Override
	protected SpringApplicationBuilder configure(SpringApplicationBuilder builder) {
		return builder.sources(AppQualiteApplication.class);
	}
	/*private final UserRepository userRepository;
	private final RoleRepository roleRepository;
	private final ServiceRepository serviceRepository;
	private final PasswordEncoder encoder;
	private final GlobalVariableConfig globalVariableConfig;*/

	public static void main(String[] args) {
		SpringApplication.run(AppQualiteApplication.class, args);
	}

/*
	@Bean
	public AuditorAware<String> auditorAware(GlobalVariableConfig cfg) {
		return new SecurityAuditorAware(cfg);
	}
*/

	@Override
	public void run(String... args) {
/*
		*//* ----------- Création des rôles ----------- *//*
		if (!roleRepository.findByName("Admin").isPresent()) {   // <-- !isPresent()
			List<Role> roles = Arrays.asList(                     // <-- Arrays.asList
					new Role(null, "Admin"),
					new Role(null, "Qualite"),
					new Role(null, "Consulteur"),
					new Role(null, "Direction"),
					new Role(null, "Utilisateur")
			);
			roleRepository.saveAll(roles);
		}

		*//* ----------- Création des services ----------- *//*
		if (!serviceRepository.existsByLibelle("Informatique")) {
			List<Service> services = Arrays.asList(              // <-- Arrays.asList
					new Service(null, "Informatique"),
					new Service(null, "Qualite")
			);
			serviceRepository.saveAll(services);
		}

		*//* ----------- Création de l’utilisateur admin ----------- *//*
		if (!userRepository.existsByUsername("a.yahya")) {
			Role roleAdmin = roleRepository.findByName("Admin").get();
			User u = new User();
			u.setUsername("a.yahya");
			u.setPassword(encoder.encode("vonberuf"));
			u.setNom("ahroum");
			u.setPrenom("yahya");
			u.setEmail("a.yahya@richebois.ma");
			u.setSession("Actif");
			u.setMatricule("44896");
			u.setRoles(new ArrayList<>(Arrays.asList(roleAdmin)));
			userRepository.save(u);
		}*/
	}
}
