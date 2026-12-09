package com.tallerflow.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    // Los mismos orígenes de CORS (variable de entorno CORS_ORIGINS)
    @org.springframework.beans.factory.annotation.Value("${app.cors.allowed-origins}")
    private String[] origenesPermitidos;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Habilita un broker en memoria para los mensajes que van hacia el cliente (React)
        config.enableSimpleBroker("/topic");
        // Prefijo para los mensajes que envíe el cliente al servidor (opcional por ahora)
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // La ruta a la que se conectará React para iniciar la comunicación en tiempo real
        registry.addEndpoint("/ws-pedidos")
        .setAllowedOriginPatterns(origenesPermitidos)
        .withSockJS(); // Fallback en caso de que el navegador no soporte WebSockets nativos
    }
}