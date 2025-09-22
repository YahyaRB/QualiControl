package rb.richebois.AppQualite.service;

import org.springframework.transaction.annotation.Transactional;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;

import java.util.List;

public interface DetailIndicateurService {
    public DetailIndicateur findById(long id);
    public List<DetailIndicateur> findAll() ;
    public DetailIndicateur save(DetailIndicateur det);
    public DetailIndicateur update(DetailIndicateur ind,long id);
    public  void delete(long id);
    public boolean existsForMonthAndYear(int annee, int mois, Long indicateurId);
    public boolean existsDetailForIndicateur(Long indicateurId, int annee, int mois, Long excludeId);
    public boolean hasDetailsForIndicateur(Long indicateurId) ;
    public List<DetailIndicateur> getByAnneeAndIndicateurs(int annee, List<Long> ids);
    public List<DetailIndicateur> getDetailsComplets(int annee, Long idIndicateur);


    //New methode
    @Transactional
    void ajouterDetailEtMettreAJourMoyenne(DetailIndicateur detail);
}
