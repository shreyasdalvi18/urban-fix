package com.urbanfix.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbanfix.api.entity.Ward;
import com.urbanfix.api.service.WardService;

@RestController
@RequestMapping("/api/v1/wards")
public class WardController {

    private final WardService wardService;

    public WardController(WardService wardService) {
        this.wardService = wardService;
    }

    @GetMapping
    public List<Ward> getWards() {
        return wardService.getAllWards();
    }
}
