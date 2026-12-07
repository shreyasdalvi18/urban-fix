package com.urbanfix.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbanfix.api.entity.Ward;
import com.urbanfix.api.repository.WardRepository;

@Service
@Transactional(readOnly = true)
public class WardService {

    private final WardRepository wardRepository;

    public WardService(WardRepository wardRepository) {
        this.wardRepository = wardRepository;
    }

    public List<Ward> getAllWards() {
        return wardRepository.findAll();
    }
}
