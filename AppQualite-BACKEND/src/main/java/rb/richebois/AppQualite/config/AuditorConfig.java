package rb.richebois.AppQualite.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorAware")
public class AuditorConfig {

    private final GlobalVariableConfig globalVariableConfig;

    public AuditorConfig(GlobalVariableConfig globalVariableConfig) {
        this.globalVariableConfig = globalVariableConfig;
    }

    @Bean(name = "auditorAware")
    public AuditorAware<String> auditorAware() {
        return new rb.richebois.AppQualite.config.SecurityAuditorAware(globalVariableConfig);
    }
}