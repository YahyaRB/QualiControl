package rb.richebois.AppQualite.service.Imp;

import lombok.AllArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.payload.request.SignupRequest;
import rb.richebois.AppQualite.repository.UserRepository;
import rb.richebois.AppQualite.repository.RoleRepository;
import rb.richebois.AppQualite.security.CustomJwtAuthenticationToken;
import rb.richebois.AppQualite.service.UserService;
import rb.richebois.AppQualite.service.KeycloakAdminService;

import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@AllArgsConstructor
@Service
@Transactional
public class UserImpService implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder encoder;
    private final JavaMailSender emailSender;
    private final KeycloakAdminService keycloakAdminService;

    // ============ CORRECTIONS PRINCIPALES POUR KEYCLOAK ============

    /**
     * ✅ FIX PRINCIPAL : Récupère utilisateur avec roles EAGER-loaded
     * Solution au LazyInitializationException
     */
    @Override
    @Transactional(readOnly = true)
    public User getUserByUsername(String username) {
        // SOLUTION 1: Utiliser une requête avec JOIN FETCH
        return userRepository.findByUsernameWithRoles(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Alternative avec Hibernate.initialize()
     */
    @Override
    @Transactional(readOnly = true)
    public User getUserByUsernameWithRoles(String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // Force l'initialisation de la collection roles
            org.hibernate.Hibernate.initialize(user.getRoles());
            return user;
        }
        throw new RuntimeException("User not found with username: " + username);
    }

    @Override
    public User updateUser(User user) {
        long idUser=user.getId();
        if (user.getId() == null) {
            throw new IllegalArgumentException("User ID cannot be null for update");
        }

        if (!userRepository.existsById(user.getId())) {
            throw new RuntimeException("User not found with id: " + user.getId());
        }
         user.setId(idUser);
        return userRepository.save(user);
    }

    @Override
    public List<User> getActiveUsers() {
        return userRepository.findByStatutTrue();
    }

    @Override
    @Transactional
    public User createUserFromKeycloak(User newUser) {
        try {
            // Vérifier si la combinaison nom/prénom existe déjà
            if (userRepository.existsByNomAndPrenom(newUser.getNom(), newUser.getPrenom())) {

                // Option A : Modifier légèrement le nom pour le rendre unique
                String originalPrenom = newUser.getPrenom();
                int counter = 1;
                while (userRepository.existsByNomAndPrenom(newUser.getNom(), newUser.getPrenom())) {
                    newUser.setPrenom(originalPrenom + counter);
                    counter++;
                }
                System.out.println("⚠️ Nom/Prénom modifié pour éviter doublon: " +
                        newUser.getNom() + " " + newUser.getPrenom());

                // Option B : Utiliser l'utilisateur existant
                // return userRepository.findByNomAndPrenom(newUser.getNom(), originalPrenom);
            }

            return userRepository.save(newUser);

        } catch (DataIntegrityViolationException e) {
            if (e.getMessage().contains("UK_utilisateur_nom_prenom")) {
                System.err.println("⚠️ Utilisateur avec ce nom/prénom existe déjà");

                // Récupérer l'utilisateur existant
                Optional<User> existing = userRepository.findByNomAndPrenom(
                        newUser.getNom(), newUser.getPrenom());

                if (existing.isPresent()) {
                    System.out.println("✅ Retour utilisateur existant: " + existing.get().getId());
                    return existing.get();
                }
            }
            throw new RuntimeException("Failed to create user: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    // ============ MÉTHODES EXISTANTES MODIFIÉES ============

    @Override
    public void sendEmail(SimpleMailMessage message) {
        emailSender.send(message);
    }

    public Optional<User> findUserResetPwdByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    @Override
    @Transactional
    public User saveUser(SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())
                || userRepository.existsByEmail(signUpRequest.getEmail())) {
            return null;
        }

        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setNom(signUpRequest.getNom());
        user.setPrenom(signUpRequest.getPrenom());
        user.setSession(signUpRequest.getSession());
        user.setMatricule(signUpRequest.getMatricule());
        user.setService(signUpRequest.getService());

        // Valeurs par défaut Keycloak
        user.setStatut(true);
        user.setKeycloakEnabled(false); // Sera activé quand synchronisé avec Keycloak

        return userRepository.save(user);
    }

    @Override
    public User updateUser(User user, long id) {
        return userRepository.findById(id).map(existingUser -> {
            existingUser.setMatricule(user.getMatricule());
            existingUser.setNom(user.getNom());
            existingUser.setPrenom(user.getPrenom());
            existingUser.setEmail(user.getEmail());
            existingUser.setRoles(user.getRoles());
            existingUser.setService(user.getService());
            existingUser.setUsername(user.getUsername());
            existingUser.setSession(user.getSession());

            // Synchroniser avec Keycloak si activé
            if (existingUser.getKeycloakEnabled() != null && existingUser.getKeycloakEnabled()) {
                try {
                    keycloakAdminService.syncUserRolesWithKeycloak(existingUser);
                } catch (Exception e) {
                    System.err.println("Erreur synchronisation Keycloak: " + e.getMessage());
                }
            }
            return userRepository.save(existingUser);
        }).orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public User finduserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    @Override
    @Transactional
    public Boolean deleteUser(Long id) {
        return userRepository.findById(id).map(user -> {
            // Désactiver au lieu de supprimer + synchroniser Keycloak
            user.setStatut(false);
            user.getRoles().clear();

            // Désactiver dans Keycloak si applicable
            if (user.getKeycloakEnabled() != null && user.getKeycloakEnabled()) {
                try {
                    keycloakAdminService.disableUserInKeycloak(user.getUsername());
                } catch (Exception e) {
                    System.err.println("Erreur désactivation Keycloak: " + e.getMessage());
                }
            }

            userRepository.save(user);
            return true;
        }).orElse(false);
    }

    @Override
    public Optional<User> findbyusername(String username) {
        return userRepository.findByUsername(username);
    }

    @Override
    public List<User> finuserbyrole(Pageable pageable, List<Role> roles) {
        return userRepository.findAllByRolesIn(roles);
    }

    @Override
    @Transactional
    public void sessionUser(long id) {
        userRepository.findById(id).ifPresent(user -> {
            boolean newStatus = !user.getSession().equals("Actif");
            user.setSession(newStatus ? "Actif" : "Inactif");
            user.setStatut(newStatus);

            // Synchroniser avec Keycloak
            if (user.getKeycloakEnabled() != null && user.getKeycloakEnabled()) {
                try {
                    if (newStatus) {
                        keycloakAdminService.enableUserInKeycloak(user.getUsername());
                    } else {
                        keycloakAdminService.disableUserInKeycloak(user.getUsername());
                    }
                } catch (Exception e) {
                    System.err.println("Erreur synchronisation statut Keycloak: " + e.getMessage());
                }
            }

            userRepository.save(user);
        });
    }

    @Override
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    @Override
    public boolean findUsernameExiste(String username) {
        return userRepository.existsByUsername(username);
    }

    @Override
    public boolean findEmailExiste(String email) {
        return userRepository.existsByEmail(email);
    }

    @Override
    public void updatePassword(long id, String newPassword) {
        // Les mots de passe sont gérés par Keycloak
        System.out.println("AVERTISSEMENT: Les mots de passe sont maintenant gérés par Keycloak");
    }

    @Override
    public Optional<User> findUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public boolean isValidPassword(long id, String password) {
        // Validation des mots de passe par Keycloak
        System.out.println("AVERTISSEMENT: Validation des mots de passe gérée par Keycloak");
        return false; // Toujours false car géré par Keycloak
    }

    @Override
    public boolean isActif(String username) {
        return userRepository.findByUsername(username)
                .map(user -> user.getStatut() != null && user.getStatut() && "Actif".equals(user.getSession()))
                .orElse(false);
    }

    @Override
    public String roleUserConnected(User user) {
        List<String> knownRoles = Arrays.asList("admin", "comptable", "consulteur", "Administration", "Chef Projet");

        return user.getRoles().stream()
                .map(Role::getName)
                .filter(knownRoles::contains)
                .findFirst()
                .orElse("caissier");
    }

    public Optional<User> findUserByResetToken(String resetToken) {
        // Reset de mot de passe géré par Keycloak
        System.out.println("AVERTISSEMENT: Reset de mot de passe géré par Keycloak");
        return Optional.empty();
    }

    @Override
    public boolean existsNomPrenom(String nom, String prenom) {
        return userRepository.existsByNomAndPrenom(nom, prenom);
    }

    @Override
    public boolean existsUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    @Override
    public boolean existsEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Override
    public boolean existsByMatricule(String matricule) {
        return userRepository.existsByMatricule(matricule);
    }

    @Override
    public boolean existsNomPrenomExcl(Long id, String nom, String prenom) {
        return userRepository.existsByNomAndPrenomAndIdNot(nom, prenom, id);
    }

    @Override
    public boolean existsUsernameExcl(Long id, String username) {
        return userRepository.existsByUsernameAndIdNot(username, id);
    }

    @Override
    public boolean existsEmailExcl(Long id, String email) {
        return userRepository.existsByEmailAndIdNot(email, id);
    }

    @Override
    public boolean existsByMatriculeAndIdNot(String matricule, Long id) {
        return userRepository.existsByMatriculeAndIdNot(matricule, id);
    }

    @Override
    public String getUsernameConnecte() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            // Support des tokens Keycloak
            if (authentication instanceof CustomJwtAuthenticationToken) {
                CustomJwtAuthenticationToken customToken = (CustomJwtAuthenticationToken) authentication;
                return customToken.getUser().getUsername();
            }
            return authentication.getName();
        }
        return "anonymous";
    }

    @Override
    public boolean existsByNomAndPrenom(String lastName, String firstName) {
        return userRepository.existsByNomAndPrenom(lastName, firstName);
    }

    // ============ NOUVELLES MÉTHODES UTILITAIRES ============

    private String generateUniqueMatricule(String username) {
        // Générer un matricule basé sur le username + timestamp
        String baseMatricule = username.toUpperCase().replaceAll("[^A-Z0-9]", "");
        if (baseMatricule.length() > 6) {
            baseMatricule = baseMatricule.substring(0, 6);
        }

        String timestamp = String.valueOf(System.currentTimeMillis()).substring(8);
        String matricule = baseMatricule + timestamp;

        // Vérifier l'unicité et ajuster si nécessaire
        int counter = 1;
        String finalMatricule = matricule;
        while (userRepository.existsByMatricule(finalMatricule)) {
            finalMatricule = matricule + counter;
            counter++;
            if (counter > 999) {
                // Fallback en cas de problème
                finalMatricule = "USR" + System.currentTimeMillis();
                break;
            }
        }

        return finalMatricule;
    }

    private void assignDefaultRole(User user) {
        try {
            // Assigner le rôle "USER" par défaut s'il existe
            Optional<Role> defaultRole = roleRepository.findByName("USER");
            if (defaultRole.isPresent()) {
                if (user.getRoles() == null) {
                    user.setRoles(new HashSet<>());
                }
                user.getRoles().add(defaultRole.get());
                userRepository.save(user);

                // Synchroniser avec Keycloak
                try {
                    keycloakAdminService.syncUserRolesWithKeycloak(user);
                } catch (Exception e) {
                    System.err.println("Erreur synchronisation rôle par défaut avec Keycloak: " + e.getMessage());
                }
            }
        } catch (Exception e) {
            System.err.println("Erreur lors de l'assignation du rôle par défaut: " + e.getMessage());
        }
    }
}