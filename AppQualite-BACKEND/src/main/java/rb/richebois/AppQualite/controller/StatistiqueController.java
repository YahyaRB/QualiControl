package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.service.StatistiqueService;

import java.util.ArrayList;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/stat")
public class StatistiqueController {

    private StatistiqueService statistiqueService;

    @GetMapping("/moyennes-par-mois")
    public ResponseEntity<List<ServiceMoyenneMoisDTO>> getMoyennesMensuelles() {
        return ResponseEntity.ok(statistiqueService.getMoyennesMensuellesParService());
    }
    @GetMapping("/moyennes-annuelles")
    public List<MoyenneAnnuelleDTO> getMoyennesAnnueles() {
        return statistiqueService.getMoyennesAnnueles();
    }
    @GetMapping("/moyenne-globale")
    public ResponseEntity<Double> getMoyenneGlobale() {
        return ResponseEntity.ok(statistiqueService.getMoyenneGlobale());
    }
    @GetMapping("/countAll")
    public List<Long> countAllDetailIndicateur(@RequestParam int currentYear) {
        List<Long> tabCount=new ArrayList<Long>();
        tabCount.add(statistiqueService.countAllDetailIndicateur(currentYear));
        tabCount.add(statistiqueService.countAllIndicateurs());
        tabCount.add(statistiqueService.countAllServices());
        return tabCount;
    }

}


//package rb.richebois.AppQualite.controller;
//
//import lombok.AllArgsConstructor;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO;
//import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
//import rb.richebois.AppQualite.service.StatistiqueService;
//
//import java.util.ArrayList;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//@RestController
//@RequestMapping("/api/stat")
//public class StatistiqueController {
//
//    @Autowired
//    private StatistiqueService statistiqueService;
//
//    @GetMapping("/moyennes-par-mois")
//    public ResponseEntity<?> getMoyennesMensuelles() {
//        try {
//            List<ServiceMoyenneMoisDTO> result = statistiqueService.getMoyennesMensuellesParService();
//            return ResponseEntity.ok(result);
//        } catch (Exception e) {
//            System.err.println("Erreur getMoyennesMensuelles: " + e.getMessage());
//            e.printStackTrace();
//
//            Map<String, Object> error = new HashMap<>();
//            error.put("success", false);
//            error.put("error", "Erreur lors du calcul des moyennes mensuelles: " + e.getMessage());
//            return ResponseEntity.status(500).body(error);
//        }
//    }
//
//    @GetMapping("/moyennes-annuelles")
//    public ResponseEntity<?> getMoyennesAnnueles() {
//        try {
//            List<MoyenneAnnuelleDTO> result = statistiqueService.getMoyennesAnnueles();
//            return ResponseEntity.ok(result);
//        } catch (Exception e) {
//            System.err.println("Erreur getMoyennesAnnueles: " + e.getMessage());
//            e.printStackTrace();
//
//            Map<String, Object> error = new HashMap<>();
//            error.put("success", false);
//            error.put("error", "Erreur lors du calcul des moyennes annuelles: " + e.getMessage());
//            return ResponseEntity.status(500).body(error);
//        }
//    }
//
//    @GetMapping("/moyenne-globale")
//    public ResponseEntity<?> getMoyenneGlobale() {
//        try {
//            Double result = statistiqueService.getMoyenneGlobale();
//            return ResponseEntity.ok(result);
//        } catch (Exception e) {
//            System.err.println("Erreur getMoyenneGlobale: " + e.getMessage());
//            e.printStackTrace();
//
//            Map<String, Object> error = new HashMap<>();
//            error.put("success", false);
//            error.put("error", "Erreur lors du calcul de la moyenne globale: " + e.getMessage());
//            return ResponseEntity.status(500).body(error);
//        }
//    }
//
//    @GetMapping("/countAll")
//    public ResponseEntity<?> countAllDetailIndicateur(@RequestParam int currentYear) {
//        try {
//            List<Long> tabCount = new ArrayList<Long>();
//            tabCount.add(statistiqueService.countAllDetailIndicateur(currentYear));
//            tabCount.add(statistiqueService.countAllIndicateurs());
//            tabCount.add(statistiqueService.countAllServices());
//            return ResponseEntity.ok(tabCount);
//        } catch (Exception e) {
//            System.err.println("Erreur countAllDetailIndicateur: " + e.getMessage());
//            e.printStackTrace();
//
//            Map<String, Object> error = new HashMap<>();
//            error.put("success", false);
//            error.put("error", "Erreur lors du comptage: " + e.getMessage());
//            return ResponseEntity.status(500).body(error);
//        }
//    }
//}