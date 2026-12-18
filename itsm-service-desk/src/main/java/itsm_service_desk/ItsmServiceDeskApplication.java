
package itsm_service_desk;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ItsmServiceDeskApplication {

    public static void main(String[] args) {
        SpringApplication.run(ItsmServiceDeskApplication.class, args);
    }

}
