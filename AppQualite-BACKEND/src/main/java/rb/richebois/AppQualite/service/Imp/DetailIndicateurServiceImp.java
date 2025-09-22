package rb.richebois.AppQualite.service.Imp;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.User;
import rb.richebois.AppQualite.entity.ValeursIndicateur;
import rb.richebois.AppQualite.repository.DetailIndicateurRepository;
import rb.richebois.AppQualite.repository.IndicateurRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.DetailIndicateurService;
import rb.richebois.AppQualite.service.UserService;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DetailIndicateurServiceImp implements DetailIndicateurService {

    private final ValeursIndicateurRepository valeursIndicateurRepository;
    private final UserService userService;
    private final DetailIndicateurRepository detindicateurRepository;
    private final IndicateurRepository indicateurRepository;

    @Override
    public DetailIndicateur findById(long id) {
        return detindicateurRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Détail indicateur introuvable avec id = " + id));
    }

    @Override
    public List<DetailIndicateur> findAll() {
        User userConnected = userService.findbyusername(userService.getUsernameConnecte())
                .orElseThrow(() -> new NoSuchElementException("Utilisateur connecté introuvable"));

        boolean isUtilisateur = userConnected.getRoles().stream()
                .anyMatch(role -> "Utilisateur".equalsIgnoreCase(role.getName()));

        if (isUtilisateur) {
            Long serviceId = userConnected.getService().getId();
            return detindicateurRepository.findByIndicateur_Service_IdOrderByAnneeDescMoisDesc(serviceId);
        }

        return detindicateurRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @Override
    public DetailIndicateur save(DetailIndicateur det) {
        return detindicateurRepository.save(det);
    }

    @Override
    public DetailIndicateur update(DetailIndicateur det, long id) {
        Optional<DetailIndicateur> optionalDetail = detindicateurRepository.findById(id);
        if (optionalDetail.isEmpty()) {
            throw new NoSuchElementException("Impossible de modifier : ID inexistant " + id);
        }
        det.setId(id);
        DetailIndicateur updated = detindicateurRepository.save(det);
        mettreAJourMoyenne(updated.getIndicateur().getId(), updated.getAnnee());
        return updated;
    }

    @Override
    public void delete(long id) {
        Optional<DetailIndicateur> optionalDetail = detindicateurRepository.findById(id);
        if (optionalDetail.isEmpty()) {
            throw new NoSuchElementException("Impossible de supprimer : ID inexistant " + id);
        }
        DetailIndicateur detail = optionalDetail.get();
        Long indicateurId = detail.getIndicateur().getId();
        int annee = detail.getAnnee();
        detindicateurRepository.deleteById(id);
        mettreAJourMoyenne(indicateurId, annee);
    }

    @Override
    public boolean existsForMonthAndYear(int annee, int mois, Long indicateurId) {
        return detindicateurRepository.existsByAnneeAndMoisAndIndicateur_Id(annee, mois, indicateurId);
    }

    @Override
    public boolean existsDetailForIndicateur(Long indicateurId, int annee, int mois, Long excludeId) {
        return detindicateurRepository.existsByIndicateurIdAndAnneeAndMoisAndIdNot(indicateurId, annee, mois, excludeId);
    }

    @Override
    public boolean hasDetailsForIndicateur(Long indicateurId) {
        return detindicateurRepository.countByIndicateurId(indicateurId) > 0;
    }

    @Override
    public List<DetailIndicateur> getByAnneeAndIndicateurs(int annee, List<Long> ids) {
        return detindicateurRepository.findByAnneeAndIndicateurIds(annee, ids);
    }

    @Override
    public List<DetailIndicateur> getDetailsComplets(int annee, Long idIndicateur) {
        List<DetailIndicateur> existingDetails =
                detindicateurRepository.findByIndicateur_IdAndAnneeOrderByMoisAsc(idIndicateur, annee);

        Map<Integer, DetailIndicateur> map = existingDetails.stream()
                .collect(Collectors.toMap(DetailIndicateur::getMois, d -> d));

        List<DetailIndicateur> result = new ArrayList<>();

        for (int mois = 1; mois <= 12; mois++) {
            if (map.containsKey(mois)) {
                result.add(map.get(mois));
            } else {
                DetailIndicateur d = new DetailIndicateur();
                d.setMois(mois);
                d.setAnnee(annee);
                d.setValeur(0);
                result.add(d);
            }
        }

        return result;
    }
    //New methode
    @Transactional
    @Override
    public void ajouterDetailEtMettreAJourMoyenne(DetailIndicateur detail) {
        // 1. Enregistrer le nouveau détail
        detindicateurRepository.save(detail);

        Long indicateurId = detail.getIndicateur().getId();
        int annee = detail.getAnnee();

        // 2. Récupérer tous les détails pour cet indicateur et cette année
        List<DetailIndicateur> details = detindicateurRepository.findByIndicateurIdAndAnnee(indicateurId, annee);

        // 3. Calculer la moyenne
        double moyenne = details.stream()
                .mapToDouble(DetailIndicateur::getValeur)
                .average()
                .orElse(0.0);

        // 4. Chercher la ValeurIndicateur correspondante
        Optional<ValeursIndicateur> optionalValeur = valeursIndicateurRepository
                .findByIndicateurIdAndAnnee(indicateurId, annee);

        if (optionalValeur.isPresent()) {
            ValeursIndicateur valeur = optionalValeur.get();
            valeur.setMoyenne((float) moyenne);
            valeursIndicateurRepository.save(valeur);
        } else {
            // Optionnel : créer un enregistrement si aucun n'existe
            ValeursIndicateur nouvelleValeur = new ValeursIndicateur();
            nouvelleValeur.setIndicateur(detail.getIndicateur());
            nouvelleValeur.setAnnee(annee);
            nouvelleValeur.setMoyenne((float) moyenne);
            valeursIndicateurRepository.save(nouvelleValeur);
        }
    }
    public void mettreAJourMoyenne(Long indicateurId, int annee) {
        Indicateur indicateur = indicateurRepository.findById(indicateurId)
                .orElseThrow(() -> new RuntimeException("Indicateur non trouvé"));

        List<DetailIndicateur> details = detindicateurRepository.findByIndicateurIdAndAnnee(indicateurId, annee);
        Optional<ValeursIndicateur> valeurOpt = valeursIndicateurRepository.findByIndicateurIdAndAnnee(indicateurId, annee);

        if (valeurOpt.isPresent()) {
            ValeursIndicateur valeur = valeurOpt.get();
            float moyenne = details.isEmpty() ? 0 : (float) details.stream().mapToDouble(DetailIndicateur::getValeur).average().orElse(0.0);
            valeur.setMoyenne(moyenne);
            valeursIndicateurRepository.save(valeur);
        }
    }

}
