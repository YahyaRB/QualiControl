package rb.richebois.AppQualite.controller;

import com.tutorial.message.ResponseMessage;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.payload.request.SignupRequest;
import rb.richebois.AppQualite.service.RoleService;
import rb.richebois.AppQualite.service.ServService;
import rb.richebois.AppQualite.service.UserService;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;
    private final ServService servService;
    private final RoleService roleService;

    @PostMapping("/addUser")
    public User addUser(@RequestBody SignupRequest req) {
        return userService.saveUser(req);
    }

    @GetMapping("/Liste")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/updateUser/{id}")
    public User updateUser(
            @PathVariable Long id,
            @RequestBody User user
    ) {
        return userService.updateUser(user, id);
    }

    @DeleteMapping("/Supprimer/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }

    @GetMapping("/userById/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.finduserById(id);
    }

    @GetMapping("/isSessionActif/{username}")
    public boolean IsActifSession(@PathVariable String username) {
        return userService.isActif(username);
    }

    @PostMapping("/addRolesUpdated/{id}/{roleId}")
    public ResponseEntity<Void> addRolesUserUpdated(
            @PathVariable Long id,
            @PathVariable Integer roleId
    ) {
        User user = userService.finduserById(id);
        Role roleUser = roleService.getRoleById(roleId).get();
        user.getRoles().add(roleUser);
        userService.updateUser(user, id);
        return ResponseEntity.noContent().build();
    }

/*    *//*    @PreAuthorize("hasAnyAuthority('admin')")*//*
    @PutMapping("/changePassword/{id}")
    public ResponseEntity<ResponseMessage> updatePasswordUser(@PathVariable long id, @RequestBody String newPassword) {
        String message = "";
        try {
            // MODIFIÉ : Avertissement que les mots de passe sont gérés par Keycloak
            if (userService.finduserById(id).getKeycloakEnabled() != null &&
                    userService.finduserById(id).getKeycloakEnabled()) {
                message = "AVERTISSEMENT: Les mots de passe sont maintenant gérés par Keycloak. Cette opération n'a aucun effet.";
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ResponseMessage(message));
            }

            userService.updatePassword(id, newPassword);
            message = "Le mot de passe est modifié avec succès: ";
            return ResponseEntity.status(HttpStatus.OK).body(new ResponseMessage(message));
        } catch (Exception e) {
            message = "Impossible de modifier le mot de passe. Erreur: " + e.getMessage();
            return ResponseEntity.status(HttpStatus.EXPECTATION_FAILED).body(new ResponseMessage(message));
        }
    }*/

    @PostMapping("/deleteRolesUpdated/{id}")
    public ResponseEntity<Void> deleteAllRoles(@PathVariable Long id) {
        User user = userService.finduserById(id);
        // CORRIGÉ : Utilisation de HashSet au lieu d'ArrayList pour Set<Role>
        user.setRoles(new HashSet<>());
        userService.updateUser(user, id);
        return ResponseEntity.noContent().build();
    }

    // Vérifications d'unicité pour la mise à jour
    @GetMapping("/exists")
    public ResponseEntity<Boolean> existsNomPrenom(
            @RequestParam String nom,
            @RequestParam String prenom,
            @RequestParam(required = false) Long excludeId
    ) {
        boolean exists = (excludeId == null)
                ? userService.existsNomPrenom(nom, prenom)
                : userService.existsNomPrenomExcl(excludeId, nom, prenom);
        return ResponseEntity.ok(exists);
    }

    @GetMapping("/existeByUsername/{username}")
    public ResponseEntity<Boolean> existsUsernameLegacy(@PathVariable String username) {
        boolean ok = userService.existsUsername(username);
        return ResponseEntity.ok(ok);
    }

    @GetMapping("/exists-username")
    public ResponseEntity<Boolean> existsUsername(
            @RequestParam String username,
            @RequestParam(required = false) Long excludeId
    ) {
        boolean exists = (excludeId == null)
                ? userService.existsUsername(username)
                : userService.existsUsernameExcl(excludeId, username);
        return ResponseEntity.ok(exists);
    }

    @GetMapping("/existeByEmail/{email}")
    public ResponseEntity<Boolean> existsEmailLegacy(@PathVariable String email) {
        boolean ok = userService.existsEmail(email);
        return ResponseEntity.ok(ok);
    }

    @GetMapping("/exists-email")
    public ResponseEntity<Boolean> existsEmail(
            @RequestParam String email,
            @RequestParam(required = false) Long excludeId
    ) {
        boolean exists = (excludeId == null)
                ? userService.existsEmail(email)
                : userService.existsEmailExcl(excludeId, email);
        return ResponseEntity.ok(exists);
    }

/*    @GetMapping("/exists-matricule/{matricule}")
    public ResponseEntity<Boolean> existsMatriculeLegacy(@PathVariable String matricule) {
        boolean ok = userService.existsByMatricule(matricule);
        return ResponseEntity.ok(ok);
    }

    @GetMapping("/exists-matricule-for-update")
    public ResponseEntity<Boolean> existsMatriculeForUpdate(
            @RequestParam String matricule,
            @RequestParam Long id
    ) {
        boolean exists = userService.existsByMatriculeAndIdNot(matricule, id);
        return ResponseEntity.ok(exists);
    }*/

    @PostMapping("/affectService/{idUser}/{idService}")
    public ResponseEntity<Void> affectServiceToUser(@PathVariable Long idUser, @PathVariable Long idService) {

        User user = userService.finduserById(idUser);
        Service service = servService.findById(idService);
        // CORRIGÉ : Utilisation de HashSet au lieu d'ArrayList pour Set<Role>
        user.setService(service);
        userService.updateUser(user, idUser);
        return ResponseEntity.noContent().build();

    }
}