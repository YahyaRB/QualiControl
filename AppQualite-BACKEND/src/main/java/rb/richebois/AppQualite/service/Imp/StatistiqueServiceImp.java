package rb.richebois.AppQualite.service.Imp;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.repository.DetailIndicateurRepository;
import rb.richebois.AppQualite.repository.IndicateurRepository;
import rb.richebois.AppQualite.repository.ServiceRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.StatistiqueService;

import java.time.Year;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
@AllArgsConstructor
@Service
public class StatistiqueServiceImp implements StatistiqueService {

    private DetailIndicateurRepository detailIndicateurRepository;
    private ValeursIndicateurRepository valeursIndicateurRepository;
    private IndicateurRepository indicateurRepository;
    private ServiceRepository serviceRepository;

    @Override
    public List<ServiceMoyenneMoisDTO> getMoyennesMensuellesParService() {
        int currentYear = Year.now().getValue();
        int startYear = currentYear - 4;
        List<Object[]> rows = detailIndicateurRepository.getMoyennesMensuellesParService(startYear, currentYear);
        List<ServiceMoyenneMoisDTO> result = new ArrayList<>();

        for (Object[] row : rows) {
            String serviceLibelle = (String) row[0];
            Integer annee = ((Number) row[1]).intValue();
            Integer mois = ((Number) row[2]).intValue();
            Double moyenne = ((Number) row[3]).doubleValue();

            result.add(new ServiceMoyenneMoisDTO(serviceLibelle,annee, mois, moyenne));
        }

        return result;
    }
@Override
public List<MoyenneAnnuelleDTO> getMoyennesAnnueles() {
    return valeursIndicateurRepository.findMoyenneParAnnee()
            .stream()
            .limit(5)
            .sorted(Comparator.comparing(MoyenneAnnuelleDTO::getAnnee)) // du plus ancien au plus récent
            .collect(Collectors.toList());
}
    @Override
    public Double getMoyenneGlobale() {
        Double moyenne = valeursIndicateurRepository.findMoyenneGlobale();
        return (moyenne != null ? Math.round(moyenne * 100.0) / 100.0 : 0.0);
    }

    @Override
    public long countAllDetailIndicateur(int currentYear) {
        return detailIndicateurRepository.countAllDetailIndicateur(currentYear);
    }

    @Override
    public long countAllIndicateurs() {
        return indicateurRepository.countAllIndicateurs();
    }
    @Override
    public long countAllServices() {
        return serviceRepository.countAllServices();
    }
}