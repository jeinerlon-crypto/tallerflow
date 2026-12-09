package com.tallerflow;

import jakarta.annotation.PostConstruct;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class TallerFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(TallerFlowApplication.class, args);
    }

    @PostConstruct
    public void init() {
        // Fuerza a Java a usar la hora de Colombia en todo el sistema
        TimeZone.setDefault(TimeZone.getTimeZone("America/Bogota"));
    }
}