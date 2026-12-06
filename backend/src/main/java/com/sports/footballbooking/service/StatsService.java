package com.sports.footballbooking.service;

import com.sports.footballbooking.dto.AdminStatsResponse;
import com.sports.footballbooking.repository.*;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.math.BigDecimal;
import java.util.Map;

@ApplicationScoped
public class StatsService {

    @Inject
    private BookingRepository bookingRepository;

    @Inject
    private UserRepository userRepository;

    @Inject
    private FieldRepository fieldRepository;

    @Inject
    private TeamRepository teamRepository;

    @Inject
    private MatchRepository matchRepository;

    public AdminStatsResponse getAdminStats() {
        Map<String, Long> usersByRole = userRepository.countByRole();
        Map<String, Long> usersByStatus = userRepository.countByStatus();
        Map<String, Long> fieldsByStatus = fieldRepository.countByStatus();
        Map<String, Long> bookingsByStatus = bookingRepository.countByStatusAdmin();
        BigDecimal totalRevenue = bookingRepository.sumRevenueAdmin();
        long totalTeams = teamRepository.countAll();
        long totalMatches = matchRepository.countAll();

        return new AdminStatsResponse(
                usersByRole,
                usersByStatus,
                fieldsByStatus,
                bookingsByStatus,
                totalRevenue,
                totalTeams,
                totalMatches
        );
    }
}
