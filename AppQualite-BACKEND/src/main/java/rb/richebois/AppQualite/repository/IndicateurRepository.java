package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;

import java.util.List;

public interface IndicateurRepository extends JpaRepository<Indicateur,Long> {
    boolean existsByLibelle(String libelle);
    Indicateur findByLibelle(String libelle);
    List<Indicateur> findByService(Service service);
    boolean existsByLibelleIgnoreCaseAndServiceIdAndIdNot(String libelle, Long serviceId, Long id);
    boolean existsByLibelleIgnoreCaseAndServiceId(String libelle, Long serviceId);
    long countByServiceId(Long serviceId);
    @Query("SELECT DISTINCT v.indicateur FROM ValeursIndicateur v WHERE v.annee = :annee")
    List<Indicateur> findIndicateursByValeurAnnee(@Param("annee") int annee);

    @Query("SELECT DISTINCT d.indicateur FROM DetailIndicateur d WHERE d.annee = :annee")
    List<Indicateur> findIndicateursByDetailAnnee(@Param("annee") int annee);
    @Query("SELECT COUNT(i) FROM Indicateur i")
    long countAllIndicateurs();



}
