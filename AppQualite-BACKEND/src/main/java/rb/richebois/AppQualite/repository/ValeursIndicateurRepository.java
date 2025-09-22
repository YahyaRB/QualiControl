package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.ValeursIndicateur;

import java.util.List;
import java.util.Optional;

public interface ValeursIndicateurRepository extends JpaRepository<ValeursIndicateur,Long> {
    List<ValeursIndicateur> findAllByOrderByIdDesc();
    boolean existsByAnneeAndIndicateurId(int annee, Long indicateurId);

    List<ValeursIndicateur> findByIndicateur_Service_IdOrderByAnneeDesc(Long serviceId);

    // ValeurIndicateurRepository.java
    @Query("SELECT v FROM ValeursIndicateur v WHERE v.annee = :annee AND v.indicateur.id IN :ids")
    List<ValeursIndicateur> findByAnneeAndIndicateurIds(@Param("annee") int annee, @Param("ids") List<Long> ids);
    List<ValeursIndicateur> findByIndicateur(Indicateur indicateur);

    // Service


        @Query("SELECT NEW rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO(v.annee, AVG(v.Moyenne)) " +
                "FROM ValeursIndicateur v " +
                "GROUP BY v.annee " +
                "ORDER BY v.annee DESC")
       public List<MoyenneAnnuelleDTO> findMoyenneParAnnee();
    @Query("SELECT AVG(v.Moyenne) FROM ValeursIndicateur v")
    Double findMoyenneGlobale();
    Optional<ValeursIndicateur> findByIndicateurIdAndAnnee(Long indicateurId, int annee);

    List<ValeursIndicateur> findByIndicateurAndAnnee(Indicateur indicateur, int annee);


}




