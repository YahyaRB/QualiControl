package rb.richebois.AppQualite.security;

import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.service.UserService;
import rb.richebois.AppQualite.repository.RoleRepository;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import javax.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.List;

@Component
public class CustomJwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private final UserService userService;
    private final RoleRepository roleRepository;

    public CustomJwtAuthenticationConverter(UserService userService, RoleRepository roleRepository) {
        this.userService = userService;
        this.roleRepository = roleRepository;
    }

    @Override
    @Transactional
    public AbstractAuthenticationToken convert(Jwt jwt) {
        try {
            System.out.println("🔐 === DÉBUT CONVERSION JWT SIMPLIFIÉE ===");

            String keycloakLogin = jwt.getClaimAsString("preferred_username");
            String keycloakId = jwt.getSubject();

            System.out.println("🔐 Keycloak Login: " + keycloakLogin);
            System.out.println("🔐 Keycloak ID: " + keycloakId);

            if (keycloakLogin == null || keycloakLogin.isEmpty()) {
                System.err.println("❌ preferred_username manquant dans le JWT");
                throw new IllegalArgumentException("preferred_username is required");
            }

            // Récupérer ou créer l'utilisateur
            User user = getOrCreateUser(jwt, keycloakLogin, keycloakId);

            if (user == null) {
                System.err.println("❌ Impossible de récupérer/créer l'utilisateur");
                throw new RuntimeException("User creation/retrieval failed");
            }

            System.out.println("✅ Utilisateur traité: " + user.getUsername() + " (ID: " + user.getId() + ")");

            // Construire les authorities
            Collection<GrantedAuthority> authorities = buildAuthorities(user, jwt);

            System.out.println("✅ " + authorities.size() + " authorities créées");
            System.out.println("🔐 === FIN CONVERSION JWT ===");

            return new CustomJwtAuthenticationToken(jwt, authorities, user.getUsername(), user);

        } catch (Exception e) {
            System.err.println("❌ Erreur conversion JWT: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("JWT Authentication failed: " + e.getMessage(), e);
        }
    }

    /**
     * Méthode simplifiée pour récupérer ou créer un utilisateur
     */
    private User getOrCreateUser(Jwt jwt, String keycloakLogin, String keycloakId) {
        try {
            if (userService.existsByUsername(keycloakLogin)) {
                // Utilisateur existant
                User existingUser = userService.getUserByUsername(keycloakLogin);
                System.out.println("👤 Utilisateur existant: " + existingUser.getUsername());

                // Mise à jour simple
                updateUserFromKeycloak(existingUser, jwt, keycloakId);
                return userService.updateUser(existingUser);
            } else {
                // Nouvel utilisateur
                System.out.println("🆕 Création nouvel utilisateur: " + keycloakLogin);
                return createUserFromKeycloak(jwt, keycloakLogin, keycloakId);
            }
        } catch (Exception e) {
            System.err.println("❌ Erreur dans getOrCreateUser: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to get or create user", e);
        }
    }

    /**
     * Met à jour un utilisateur existant avec les données Keycloak
     */
    private void updateUserFromKeycloak(User user, Jwt jwt, String keycloakId) {
        // Keycloak ID
        if (user.getKeycloakId() == null || !user.getKeycloakId().equals(keycloakId)) {
            user.setKeycloakId(keycloakId);
            user.setKeycloakEnabled(true);
        }

        // Informations personnelles
        String email = jwt.getClaimAsString("email");
        if (email != null && !email.equals(user.getEmail())) {
            user.setEmail(email);
        }

        String firstName = jwt.getClaimAsString("given_name");
        if (firstName != null && !firstName.equals(user.getPrenom())) {
            user.setPrenom(firstName);
        }

        String lastName = jwt.getClaimAsString("family_name");
        if (lastName != null && !lastName.equals(user.getNom())) {
            user.setNom(lastName);
        }

        // Dernière connexion
        user.setDernierConnex(LocalDateTime.now());
        user.setSession("Actif");

        // Synchroniser les rôles de manière simple
        syncUserRoles(user, jwt);

        System.out.println("🔄 Utilisateur mis à jour: " + user.getUsername());
    }

    /**
     * Crée un nouvel utilisateur à partir des données Keycloak
     */
    private User createUserFromKeycloak(Jwt jwt, String keycloakLogin, String keycloakId) {
        try {
            User newUser = new User();
            newUser.setKeycloakId(keycloakId);
            newUser.setUsername(keycloakLogin);
            newUser.setEmail(jwt.getClaimAsString("email"));
            newUser.setPrenom(jwt.getClaimAsString("given_name"));
            newUser.setNom(jwt.getClaimAsString("family_name"));
            newUser.setStatut(true);
            newUser.setKeycloakEnabled(true);
            newUser.setDernierConnex(LocalDateTime.now());
            newUser.setSession("Actif");

            // Assigner rôle par défaut
            Role defaultRole = getOrCreateRole("USER");
            Set<Role> roles = new HashSet<>();
            roles.add(defaultRole);
            newUser.setRoles(roles);

            User savedUser = userService.createUserFromKeycloak(newUser);

            // Synchroniser les rôles après création
            syncUserRoles(savedUser, jwt);

            System.out.println("✅ Nouvel utilisateur créé: " + savedUser.getUsername());
            return userService.updateUser(savedUser);

        } catch (Exception e) {
            System.err.println("❌ Erreur création utilisateur: " + e.getMessage());
            throw new RuntimeException("Failed to create user", e);
        }
    }

    /**
     * Synchronise les rôles de l'utilisateur avec ceux de Keycloak
     */
    private void syncUserRoles(User user, Jwt jwt) {
        try {
            Set<String> keycloakRoles = extractKeycloakRoles(jwt);
            Set<Role> roles = new HashSet<>();

            for (String roleName : keycloakRoles) {
                Role role = getOrCreateRole(roleName);
                if (role != null) {
                    roles.add(role);
                }
            }

            // Assurer qu'il y a au moins un rôle
            if (roles.isEmpty()) {
                Role defaultRole = getOrCreateRole("USER");
                roles.add(defaultRole);
            }

            user.setRoles(roles);
            System.out.println("🔄 Rôles synchronisés: " + roles.size() + " rôles");

        } catch (Exception e) {
            System.err.println("⚠️ Erreur synchronisation rôles: " + e.getMessage());
            // En cas d'erreur, assigner rôle par défaut
            Set<Role> defaultRoles = new HashSet<>();
            defaultRoles.add(getOrCreateRole("USER"));
            user.setRoles(defaultRoles);
        }
    }

    /**
     * Extrait les rôles métier depuis le JWT Keycloak
     */
    private Set<String> extractKeycloakRoles(Jwt jwt) {
        Set<String> roles = new HashSet<>();

        try {
            // Récupérer les rôles depuis realm_access
            Object realmAccess = jwt.getClaim("realm_access");
            if (realmAccess instanceof java.util.Map) {
                @SuppressWarnings("unchecked")
                java.util.Map<String, Object> realmMap = (java.util.Map<String, Object>) realmAccess;
                Object rolesObj = realmMap.get("roles");

                if (rolesObj instanceof java.util.List) {
                    @SuppressWarnings("unchecked")
                    java.util.List<String> rolesList = (java.util.List<String>) rolesObj;

                    for (String role : rolesList) {
                        String cleanRole = cleanRoleName(role);
                        if (isBusinessRole(cleanRole)) {
                            roles.add(cleanRole);
                            System.out.println("🔍 Rôle métier extrait: " + cleanRole);
                        }
                    }
                }
            }

            // Si aucun rôle métier, ajouter USER par défaut
            if (roles.isEmpty()) {
                roles.add("USER");
            }

        } catch (Exception e) {
            System.err.println("⚠️ Erreur extraction rôles: " + e.getMessage());
            roles.add("USER");
        }

        return roles;
    }

    /**
     * Nettoie le nom du rôle
     */
    private String cleanRoleName(String roleName) {
        if (roleName == null) return "USER";

        String cleaned = roleName.trim().toUpperCase();
        if (cleaned.startsWith("ROLE_")) {
            cleaned = cleaned.substring(5);
        }
        return cleaned.isEmpty() ? "USER" : cleaned;
    }

    /**
     * Vérifie si c'est un rôle métier (pas système)
     */
    private boolean isBusinessRole(String roleName) {
        Set<String> systemRoles = Set.of(
                "OFFLINE_ACCESS",
                "UMA_AUTHORIZATION",
                "DEFAULT-ROLES-APPQUALITE-REALM",
                "DEFAULT-ROLES-AGILEO-REALM"
        );
        return !systemRoles.contains(roleName.toUpperCase());
    }

    /**
     * Récupère ou crée un rôle
     */
    private Role getOrCreateRole(String roleName) {
        try {
            if (roleRepository.existsByName(roleName)) {
                return roleRepository.findFirstByName(roleName).orElse(null);
            }

            Role newRole = new Role();
            newRole.setName(roleName);
            Role savedRole = roleRepository.save(newRole);
            System.out.println("✅ Nouveau rôle créé: " + roleName);
            return savedRole;

        } catch (Exception e) {
            System.err.println("❌ Erreur création rôle " + roleName + ": " + e.getMessage());
            return null;
        }
    }

    /**
     * Construit les authorities pour Spring Security
     */
    private Collection<GrantedAuthority> buildAuthorities(User user, Jwt jwt) {
        Set<GrantedAuthority> authorities = new HashSet<>();

        // Authorities depuis la base de données
        if (user.getRoles() != null) {
            for (Role role : user.getRoles()) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getName().toUpperCase()));
                authorities.add(new SimpleGrantedAuthority(role.getName().toUpperCase()));
                System.out.println("🔑 Authority ajoutée: " + role.getName().toUpperCase());
            }
        }

        // Authorities depuis Keycloak (pour compatibilité)
        Set<String> keycloakRoles = extractKeycloakRoles(jwt);
        for (String role : keycloakRoles) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));
            authorities.add(new SimpleGrantedAuthority(role.toUpperCase()));
        }

        // Authority par défaut si nécessaire
        if (authorities.isEmpty()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
            authorities.add(new SimpleGrantedAuthority("USER"));
        }

        return authorities;
    }
}