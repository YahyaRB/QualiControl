package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import rb.richebois.AppQualite.entity.ImprovementJournal;

import java.time.LocalDate;
import java.util.List;

public interface ImprovementJournalRepository extends JpaRepository<ImprovementJournal, Long> {
    @Query("select MAX(j.actionNumber) from ImprovementJournal j where LOWER(j.service.libelle) = LOWER(:service) ")
    Long lastActionNumberByService(@Param("service") String service);
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM improvement_journal", nativeQuery = true)
    void deleteAllJournalsNative();
//    List<ImprovementJournal> findImprovementByYearAndService(int annee, String serviceLibelle);
@Query("SELECT j FROM ImprovementJournal j WHERE j.year = :annee AND j.service.libelle = :serviceLibelle")
List<ImprovementJournal> findImprovementByYearAndService(@Param("annee") int annee, @Param("serviceLibelle") String serviceLibelle);
    List<ImprovementJournal> findByYearBetween(int startYear, int endYear);
    List<ImprovementJournal> findImprovementJournalByDetectionDateBetween(LocalDate startDate, LocalDate endDate);
}

