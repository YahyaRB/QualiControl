package rb.richebois.AppQualite.Dtos;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
@Getter
@Setter
public class ValeurIndicateurRequest {
    private int annee;
    private List<Long> ids;

    @Data
    public static class TokenRefreshRequest {
        private String refreshToken;
    }
}
