
package itsm_service_desk.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import itsm_service_desk.service.EmailService;

@RestController
public class EmailController {

    @Autowired
    private EmailService emailService;

    // Test email notification
    @GetMapping("/api/email/test")
    public String sendTestEmail(@RequestParam String to) {

        emailService.sendEmail(
                to,
                "ITSM Service Desk - Email Test",
                "Hello! Your email notification system is working successfully."
        );

        return "Test email sent successfully!";
    }
}
