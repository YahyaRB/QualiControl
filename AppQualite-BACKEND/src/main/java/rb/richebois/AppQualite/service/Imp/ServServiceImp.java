package rb.richebois.AppQualite.service.Imp;

import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneDTO;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.entity.ValeursIndicateur;
import rb.richebois.AppQualite.repository.IndicateurRepository;
import rb.richebois.AppQualite.repository.ServiceRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.ServService;
import rb.richebois.AppQualite.service.UserService;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@AllArgsConstructor
@org.springframework.stereotype.Service
public class ServServiceImp implements ServService {
    private UserService userService;
    private ServiceRepository serviceRepository;
    private IndicateurRepository indicateurRepository;
    private ValeursIndicateurRepository valeurIndicateurRepository;

    @Override
    public Service findById(long id) {
        return serviceRepository.findById(id).get();
    }

    @Override
    public List<Service> findAll() {
        User userConnected = userService.findbyusername(userService.getUsernameConnecte()).get();

        // CORRIGÉ : Utilisation de stream() au lieu de get(0) pour Set<Role>
        if (userConnected.getRoles().stream()
                .anyMatch(role -> "Utilisateur".equals(role.getName()))) {
            String role = userService.roleUserConnected(userConnected);
            List<Service> listeSerUser = new ArrayList<>();
            listeSerUser.add(userConnected.getService());
            return listeSerUser;
        }
        return serviceRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @Override
    public Service saveService(Service service) {
        return serviceRepository.save(service);
    }

    @Override
    public Service updateService(Service service, long id) {
        service.setId(id);
        return serviceRepository.save(service);
    }

    @Override
    public void deleteService(long id) {
        serviceRepository.deleteById(id);
    }

    @Override
    public Service findByLibelle(String libelle) {
        return serviceRepository.findByLibelle(libelle);
    }

    @Override
    public boolean existByLibelle(String libelle) {
        return serviceRepository.existsByLibelle(libelle);
    }

    @Override
    public List<ServiceMoyenneDTO> getServicesAvecMoyenneIndicateurs() {
        List<Service> services = serviceRepository.findAll();
        List<ServiceMoyenneDTO> result = new ArrayList<>();

        for (Service service : services) {
            List<Indicateur> indicateurs = indicateurRepository.findByService(service);

            List<Double> moyennes = new ArrayList<>();

            for (Indicateur indicateur : indicateurs) {
                List<ValeursIndicateur> valeurs = valeurIndicateurRepository.findByIndicateur(indicateur);
                for (ValeursIndicateur valeur : valeurs) {
                    if (valeur.getMoyenne() != null) {
                        moyennes.add(valeur.getMoyenne().doubleValue()); // conversion Float -> double si besoin
                    }
                }
            }

            double moyenneGlobale = moyennes.isEmpty()
                    ? 0
                    : moyennes.stream().mapToDouble(Double::doubleValue).average().orElse(0);

            result.add(new ServiceMoyenneDTO(service.getLibelle(), moyenneGlobale));
        }

        return result;
    }

    @Override
    public List<ServiceMoyenneDTO> getServicesAvecMoyenneAvecAnneeIndicateurs(int annee) {
        List<Service> services = serviceRepository.findAll();
        List<ServiceMoyenneDTO> result = new ArrayList<>();

        for (Service service : services) {
            List<Indicateur> indicateurs = indicateurRepository.findByService(service);

            List<Double> moyennes = new ArrayList<>();

            for (Indicateur indicateur : indicateurs) {
                List<ValeursIndicateur> valeurs = valeurIndicateurRepository
                        .findByIndicateurAndAnnee(indicateur, annee);

                for (ValeursIndicateur valeur : valeurs) {
                    if (valeur.getMoyenne() != null) {
                        moyennes.add(valeur.getMoyenne().doubleValue());
                    }
                }
            }

            double moyenneGlobale = moyennes.isEmpty()
                    ? 0
                    : moyennes.stream().mapToDouble(Double::doubleValue).average().orElse(0);

            result.add(new ServiceMoyenneDTO(service.getLibelle(), moyenneGlobale));
        }

        return result;
    }
}