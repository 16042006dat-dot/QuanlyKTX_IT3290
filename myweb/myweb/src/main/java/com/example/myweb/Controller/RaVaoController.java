package com.example.myweb.Controller;

import com.example.myweb.DTO.RaVaoCreateDTO;
import com.example.myweb.DTO.RaVaoDTO;
import com.example.myweb.Service.RaVaoService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ra-vao")
@CrossOrigin("*")
public class RaVaoController {

    private final RaVaoService raVaoService;

    public RaVaoController(RaVaoService raVaoService) {
        this.raVaoService = raVaoService;
    }

    @GetMapping
    public List<RaVaoDTO> getMyRecords() {
        return raVaoService.getMyRecords();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('RAVAO_CREATE')")
    public RaVaoDTO create(@RequestBody RaVaoCreateDTO createDTO) {
        return raVaoService.create(createDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('RAVAO_DELETE')")
    public void delete(@PathVariable Integer id) {
        raVaoService.delete(id);
    }
}