package rb.richebois.AppQualite.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;
//
@Configuration
public class WebConfig implements WebMvcConfigurer {
    //
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Configuration pour servir l'application Angular d'AppQualite
        registry.addResourceHandler("/QualiControl/**")
                .addResourceLocations("classpath:/webapp/")
                .setCachePeriod(0)
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requestedResource = location.createRelative(resourcePath);
                        return requestedResource.exists() && requestedResource.isReadable()
                                ? requestedResource
                                : new ClassPathResource("/webapp/index.html");
                    }
                });

    }

    @Override
    public void configureContentNegotiation(ContentNegotiationConfigurer configurer) {
        configurer.defaultContentType(MediaType.TEXT_HTML) ;


    }

}
/*
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Redirection vers l'application Angular pour les routes non API
        registry.addViewController("/").setViewName("forward:/APPQUALITE_DEV/index.html");
       registry.addViewController("/login").setViewName("forward:/APPQUALITE_DEV/index.html");
        registry.addViewController("/dashboard").setViewName("forward:/APPQUALITE_DEV/index.html");
       registry.addViewController("/qualite/**").setViewName("forward:/APPQUALITE_DEV/index.html");
   }
}
*/



/*

package rb.richebois.AppQualite.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // ✅ CORRECTION : Configuration des ressources statiques pour Angular
        registry.addResourceHandler("/QualiControl/**")
                .addResourceLocations("classpath:/static/QualiControl/");

        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/");

        registry.addResourceHandler("/assets/**")
                .addResourceLocations("classpath:/static/assets/");

        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600);
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // ✅ CORRECTION : Redirection par défaut vers votre application Angular
        registry.addViewController("/").setViewName("forward:/QualiControl/index.html");
        registry.addViewController("/QualiControl").setViewName("forward:/QualiControl/index.html");
    }
}
*/
