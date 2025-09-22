package rb.richebois.AppQualite.service.Imp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.repository.DetailIndicateurRepository;
import rb.richebois.AppQualite.repository.IndicateurRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.IndicateurService;
import rb.richebois.AppQualite.service.ServService;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class IndicateurServiceImp implements IndicateurService {
    @Autowired
    private ServService servService;
    @Autowired
    private DetailIndicateurRepository detailIndicateurRepository;

    @Autowired
    private ValeursIndicateurRepository valeursIndicateurRepository;
    @Autowired
    private IndicateurRepository indicateurRepository;
    @Override
    public Indicateur findById(long id) {
        return indicateurRepository.findById(id).get();
    }

    @Override
    public List<Indicateur> findAll() {
        return indicateurRepository.findAll();
    }

    @Override
    public Indicateur save(Indicateur indicateur) {
        return indicateurRepository.save(indicateur);
    }

    @Override
    public Indicateur update(Indicateur indicateur, long id) {
        indicateur.setId(id);
        return indicateurRepository.save(indicateur);
    }

    @Override
    public void delete(long id) {
        indicateurRepository.deleteById(id);
    }

    @Override
    public Indicateur findByLibelle(String libelle) {
        return indicateurRepository.findByLibelle(libelle);
    }

    @Override
    public boolean existByLibelle(String libelle) {
        return indicateurRepository.existsByLibelle(libelle);
    }
    @Override
    public boolean libelleExisteDeja(String libelle,
                                     Long serviceId,
                                     Long idExclu) {
        return indicateurRepository.existsByLibelleIgnoreCaseAndServiceIdAndIdNot(
                libelle, serviceId, idExclu);
    }

    @Override
    public boolean libelleExistePourService(String libelle, Long serviceId) {
        return indicateurRepository.existsByLibelleIgnoreCaseAndServiceId(libelle, serviceId);
    }

    @Override
    public List<Indicateur> findByService(rb.richebois.AppQualite.entity.Service service) {
        return indicateurRepository.findByService(service);
    }
    @Override
    public boolean hasIndicateursForService(Long serviceId) {
        return indicateurRepository.countByServiceId(serviceId) > 0;
    }

    @Override
    public List<Indicateur> findIndicateursExistantsPourAnnee(int annee) {
        List<Indicateur> fromValeurs = indicateurRepository.findIndicateursByValeurAnnee(annee);
        List<Indicateur> fromDetails = indicateurRepository.findIndicateursByDetailAnnee(annee);

        Set<Indicateur> resultat = new HashSet<>();
        resultat.addAll(fromValeurs);
        resultat.addAll(fromDetails);

        return new ArrayList<>(resultat);
    }




}
