package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.payload.request.SignupRequest;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.data.domain.Pageable;
import rb.richebois.AppQualite.entity.Role;

import java.util.List;
import java.util.Optional;

public interface UserService {

    // ============ NOUVELLES MÉTHODES POUR KEYCLOAK ============

    /**
     * Récupère un utilisateur par son username avec les rôles chargés (EAGER)
     * ✅ FIX PRINCIPAL pour LazyInitializationException
     */
    User getUserByUsername(String username);

    /**
     * Récupère un utilisateur avec ses rôles pour l'authentification
     */
    User getUserByUsernameWithRoles(String username);

    /**
     * Met à jour un utilisateur existant
     */
    User updateUser(User user);

    /**
     * Récupère tous les utilisateurs actifs
     */
    List<User> getActiveUsers();

    /**
     * Crée un utilisateur depuis Keycloak
     */
    User createUserFromKeycloak(User user);

    /**
     * Vérifie si un utilisateur existe par username
     */
    boolean existsByUsername(String username);

    // ============ MÉTHODES EXISTANTES ============

    void sendEmail(SimpleMailMessage message);
    Optional<User> findUserResetPwdByUsername(String username);
    User saveUser(SignupRequest signUpRequest);
    User updateUser(User user, long id);
    List<User> getAllUsers();
    User finduserById(Long id);
    Boolean deleteUser(Long id);
    Optional<User> findbyusername(String username);
    List<User> finuserbyrole(Pageable pageable, List<Role> roles);
    void sessionUser(long id);
    Optional<User> getUserById(Long id);
    boolean findUsernameExiste(String username);
    boolean findEmailExiste(String email);
    void updatePassword(long id, String newPassword);
    Optional<User> findUserByEmail(String email);
    boolean isValidPassword(long id, String password);
    boolean isActif(String username);
    String roleUserConnected(User user);
    Optional<User> findUserByResetToken(String resetToken);
    boolean existsNomPrenom(String nom, String prenom);
    boolean existsUsername(String username);
    boolean existsEmail(String email);
    boolean existsByMatricule(String matricule);
    boolean existsNomPrenomExcl(Long id, String nom, String prenom);
    boolean existsUsernameExcl(Long id, String username);
    boolean existsEmailExcl(Long id, String email);
    boolean existsByMatriculeAndIdNot(String matricule, Long id);
    String getUsernameConnecte();

    boolean existsByNomAndPrenom(String lastName, String firstName);
}