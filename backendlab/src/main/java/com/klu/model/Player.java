package com.klu.model;

import jakarta.persistence.*;

@Entity
@Table(name = "players")
public class Player {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String role; // "Batsman", "Bowler", "All-Rounder", "Wicket-Keeper"
    private String team;
    private int age;

    public Player() {}

    public Player(String name, String role, String team, int age) {
        this.name = name;
        this.role = role;
        this.team = team;
        this.age = age;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getTeam() { return team; }
    public void setTeam(String team) { this.team = team; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
}
