package com.wtn.day12.student.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaTopicConfig {

    /** Creates the `student-events` topic on startup if it does not exist. */
    @Bean
    public NewTopic studentEventsTopic(
            @Value("${app.kafka.student-events-topic:student-events}") String topic) {
        return TopicBuilder.name(topic).partitions(1).replicas(1).build();
    }
}
