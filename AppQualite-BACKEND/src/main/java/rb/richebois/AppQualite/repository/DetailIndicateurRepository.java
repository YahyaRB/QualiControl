package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.entity.DetailIndicateur;

import java.util.List;

public interface DetailIndicateurRepository extends JpaRepository<DetailIndicateur,Long> {
        List<DetailIndicateur> findAllByOrderByIdDesc();
        boolean existsByAnneeAndMoisAndIndicateur_Id(int annee, int mois, Long indicateurId);
        boolean existsByIndicateurIdAndAnneeAndMoisAndIdNot(
                Long indicateurId, int annee, int mois, Long excludeId
        );
        long countByIndicateurId(Long indicateurId);
        List<DetailIndicateur> findByIndicateurIdAndAnnee(Long idIndicateur, int annee);
        List<DetailIndicateur> findByIndicateur_Service_IdOrderByAnneeDescMoisDesc(Long serviceId);
        @Query("SELECT d FROM DetailIndicateur d WHERE d.annee = :annee AND d.indicateur.id IN :ids")
        List<DetailIndicateur> findByAnneeAndIndicateurIds(@Param("annee") int annee, @Param("ids") List<Long> ids);

        @Query("SELECT d FROM DetailIndicateur d WHERE d.annee = :annee AND d.indicateur.id = :idIndicateur")
        List<DetailIndicateur> findByIndicateur_Service_IdOrderByAnneeDescMoisDesc(@Param("annee") int annee, @Param("idIndicateur") Long idIndicateur);

        List<DetailIndicateur> findByIndicateur_IdAndAnneeOrderByMoisAsc(Long idIndicateur, int annee);
        @Query(value = "SELECT s.libelle AS serviceLibelle, " +
                "d.annee AS annee," +
                "d.mois AS mois, " +
                "AVG(d.valeur) AS moyenne " +
                "FROM detail_indicateur d " +
                "JOIN indicateurs i ON d.id_indicateur = i.id " +
                "JOIN services s ON i.id_service = s.id " +
                "AND i.type_calcul='Pourcentage'"+
                "AND d.annee BETWEEN :startYear AND :currentYear AND d.mois BETWEEN 1 AND 12"+
                "GROUP BY s.libelle, d.mois , d.annee"
                , nativeQuery = true)
        List<Object[]> getMoyennesMensuellesParService(@Param("startYear") int startYear,
        @Param("currentYear") int currentYear);
        @Query("SELECT COUNT(i) FROM DetailIndicateur i where i.annee = :currentYear")
        long countAllDetailIndicateur(@Param("currentYear") int currentYear);

}
