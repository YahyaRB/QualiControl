package rb.richebois.AppQualite.config;//package rb.richebois.AppQualite.config;
//
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.web.servlet.config.annotation.CorsRegistry;
//import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
//
//@Configuration
//public class CorsConfig {
//
//    @Value("${cors.allowed-origins:http://localhost:4200,http://localhost:3000}")
//    private String allowedOrigins;
//
//    @Value("${cors.allowed-methods:GET,POST,PUT,DELETE,OPTIONS,PATCH}")
//    private String allowedMethods;
//
//    @Value("${cors.allowed-headers:*}")
//    private String allowedHeaders;
//
//    @Value("${cors.allow-credentials:true}")
//    private boolean allowCredentials;
//
//    @Value("${cors.max-age:3600}")
//    private long maxAge;
//
//    @Bean
//    public WebMvcConfigurer getCorsConfiguration() {
//        return new WebMvcConfigurer() {
//            @Override
//            public void addCorsMappings(CorsRegistry registry) {
//                registry.addMapping("/**")
//                        // Utilisation d'allowedOriginPatterns pour supporter les wildcards avec credentials
//                        .allowedOriginPatterns(parseOrigins(allowedOrigins))
//                        .allowedMethods(allowedMethods.split(","))
//                        .allowedHeaders(allowedHeaders.split(","))
//                        .allowCredentials(allowCredentials)
//                        .maxAge(maxAge);
//            }
//        };
//    }
//
//    /**
//     * Parse les origines et nettoie les espaces
//     */
//    private String[] parseOrigins(String origins) {
//        if (origins == null || origins.trim().isEmpty()) {
//            return new String[]{"http://localhost:4200"};
//        }
//
//        String[] parsed = origins.split(",");
//        for (int i = 0; i < parsed.length; i++) {
//            parsed[i] = parsed[i].trim();
//        }
//        return parsed;
//    }
//}

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {
    /*@Bean
    public WebMvcConfigurer getCorsConfiguration(){
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins(
                                "http://localhost:4200",
                                "http://192.168.77.17:8080",
                                "http://192.168.77.17:4200"
                        )
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }*/
}