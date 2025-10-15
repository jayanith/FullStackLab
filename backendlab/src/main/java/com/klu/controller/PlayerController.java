package com.klu.controller;

import com.klu.model.Player;
import com.klu.repository.PlayerRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import java.util.*;

@RestController
@RequestMapping("/api/players")
@CrossOrigin(origins = "http://localhost:5173") // your React port
public class PlayerController {

    @Autowired
    private PlayerRepository repo;

    @GetMapping
    public List<Player> getAllPlayers() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public Player getPlayerById(@PathVariable Long id) {
        return repo.findById(id).orElse(null);
    }
    
   
   
    @PostMapping
    public Player addPlayer(@RequestBody Player player) {
        return repo.save(player);
    }

    @PutMapping("/{id}")
    public Player updatePlayer(@PathVariable Long id, @RequestBody Player updatedPlayer) {
        return repo.findById(id).map(p -> {
            p.setName(updatedPlayer.getName());
            p.setRole(updatedPlayer.getRole());
            p.setTeam(updatedPlayer.getTeam());
            p.setAge(updatedPlayer.getAge());
            return repo.save(p);
        }).orElse(null);
    }

    @DeleteMapping("/{id}")
    public void deletePlayer(@PathVariable Long id) {
        repo.deleteById(id);
    }
}
