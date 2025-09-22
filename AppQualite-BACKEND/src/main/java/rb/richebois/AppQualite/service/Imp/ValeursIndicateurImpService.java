package rb.richebois.AppQualite.service.Imp;

import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.entity.ValeursIndicateur;
import rb.richebois.AppQualite.repository.IndicateurRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.UserService;
import rb.richebois.AppQualite.service.ValeursIndicateurService;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@AllArgsConstructor
@Service
public class ValeursIndicateurImpService implements ValeursIndicateurService {
    private UserService userService;
    private ValeursIndicateurRepository valeursIndicateurRepository;

    @Override
    public ValeursIndicateur findById(long id) {
        if (id <= 0) {
            throw new IllegalArgumentException("L'identifiant doit être supérieur à 0.");
        }
        return valeursIndicateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ValeurIndicateur non trouvée avec l'id : " + id));
    }

    @Override
    public List<ValeursIndicateur> findAll() {
        User userConnected = userService.findbyusername(userService.getUsernameConnecte()).get();

        // CORRIGÉ : Utilisation de stream() au lieu de get(0) pour Set<Role>
System.out.println(userConnected.getRoles());

        if (userConnected.getRoles().stream()
                .anyMatch(role -> "Utilisateur".equals(role.getName()))) {
            String role = userService.roleUserConnected(userConnected);
            System.out.println("xxxxxxx : " + role);
            List<ValeursIndicateur> listevalUser = valeursIndicateurRepository
                    .findByIndicateur_Service_IdOrderByAnneeDesc(userConnected.getService().getId());
            return listevalUser;
        }
        return valeursIndicateurRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @Override
    public ValeursIndicateur save(ValeursIndicateur indicateur) {
        return valeursIndicateurRepository.save(indicateur);
    }

    @Override
    public ValeursIndicateur update(ValeursIndicateur indicateur, long id) {
        indicateur.setId(id);
        return valeursIndicateurRepository.save(indicateur);
    }

    @Override
    public void delete(long id) {
        valeursIndicateurRepository.deleteById(id);
    }

    @Override
    public boolean existsByAnneeAndIndicateurId(int annee, Long indicateurId) {
        return valeursIndicateurRepository.existsByAnneeAndIndicateurId(annee, indicateurId);
    }

    @Override
    public List<ValeursIndicateur> getByAnneeAndIndicateurs(int annee, List<Long> ids) {
        return valeursIndicateurRepository.findByAnneeAndIndicateurIds(annee, ids);
    }
}