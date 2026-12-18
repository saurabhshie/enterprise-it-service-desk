package itsm_service_desk;

import java.util.Scanner;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {

    public static void main(String[] args) {

        Scanner scanner = new Scanner(System.in);

        System.out.print("Enter password to generate BCrypt hash: ");
        String password = scanner.nextLine();

        if (password == null || password.isBlank()) {
            System.out.println("Password cannot be empty.");
            return;
        }

        BCryptPasswordEncoder encoder =
                new BCryptPasswordEncoder();

        String hashedPassword = encoder.encode(password);

        System.out.println("BCrypt Hash: " + hashedPassword);

        System.out.println(
                "Password Match: " +
                encoder.matches(password, hashedPassword)
        );
    }
}