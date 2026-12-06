package com.sports.footballbooking.service;

import com.sports.footballbooking.dto.*;
import com.sports.footballbooking.entity.Team;
import com.sports.footballbooking.entity.TeamMember;
import com.sports.footballbooking.entity.User;
import com.sports.footballbooking.repository.TeamMemberRepository;
import com.sports.footballbooking.repository.TeamRepository;
import com.sports.footballbooking.repository.UserRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.BadRequestException;
import jakarta.ws.rs.ForbiddenException;
import jakarta.ws.rs.NotFoundException;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class TeamService {

    public static final int MAX_MEMBERS = 11;

    @Inject
    private TeamRepository teamRepository;

    @Inject
    private TeamMemberRepository teamMemberRepository;

    @Inject
    private UserRepository userRepository;

    @Inject
    private PhotoStorageService photoStorageService;

    @Transactional
    public TeamResponse createTeam(UUID creatorId, CreateTeamRequest req) {
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new NotFoundException("Joueur introuvable"));

        if (creator.getRole() != User.Role.PLAYER) {
            throw new ForbiddenException("Seuls les joueurs peuvent créer une équipe");
        }

        int maxMembers = req.maxMembers() != null ? req.maxMembers() : MAX_MEMBERS;
        if (maxMembers < 1 || maxMembers > MAX_MEMBERS) {
            throw new BadRequestException("Le nombre de joueurs par équipe doit être compris entre 1 et " + MAX_MEMBERS);
        }

        Team team = new Team(req.name().trim(), req.description() != null ? req.description().trim() : null, maxMembers);
        teamRepository.persist(team);

        TeamMember captain = new TeamMember(team, creator, TeamMember.TeamRole.CAPTAIN);
        teamMemberRepository.persist(captain);

        List<TeamMemberResponse> members = List.of(TeamMemberResponse.from(captain));
        return TeamResponse.from(team, members);
    }

    public List<TeamResponse> getMyTeams(UUID userId) {
        List<TeamMember> memberships = teamMemberRepository.findByUser(userId);
        return memberships.stream()
                .map(m -> {
                    Team team = m.getTeam();
                    List<TeamMemberResponse> members = teamMemberRepository.findByTeam(team.getId()).stream()
                            .map(TeamMemberResponse::from)
                            .toList();
                    return TeamResponse.from(team, members);
                })
                .toList();
    }

    public TeamResponse getTeamDetails(UUID teamId, UUID userId) {
        if (!teamMemberRepository.isMember(teamId, userId)) {
            // Lecture interdite si non membre -> 404 comme stipulé
            throw new NotFoundException("Équipe introuvable");
        }

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("Équipe introuvable"));

        List<TeamMemberResponse> members = teamMemberRepository.findByTeam(teamId).stream()
                .map(TeamMemberResponse::from)
                .toList();

        return TeamResponse.from(team, members);
    }

    public List<TeamSummaryResponse> searchTeams(String name) {
        return teamRepository.searchByName(name).stream()
                .map(t -> new TeamSummaryResponse(t.getId(), t.getName()))
                .toList();
    }

    @Transactional
    public TeamResponse uploadLogo(UUID teamId, UUID captainId, java.io.InputStream is) {
        if (!teamMemberRepository.isCaptain(teamId, captainId)) {
            throw new ForbiddenException("Seul le capitaine de l'équipe peut modifier le logo");
        }

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("Équipe introuvable"));

        String oldLogo = team.getLogoFilename();
        String newLogo = photoStorageService.savePhoto(is);
        team.setLogoFilename(newLogo);

        if (oldLogo != null && !oldLogo.isBlank()) {
            photoStorageService.deletePhoto(oldLogo);
        }

        List<TeamMemberResponse> members = teamMemberRepository.findByTeam(teamId).stream()
                .map(TeamMemberResponse::from)
                .toList();
        return TeamResponse.from(team, members);
    }

    @Transactional
    public void deleteLogo(UUID teamId, UUID captainId) {
        if (!teamMemberRepository.isCaptain(teamId, captainId)) {
            throw new ForbiddenException("Seul le capitaine de l'équipe peut supprimer le logo");
        }

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("Équipe introuvable"));

        if (team.getLogoFilename() != null && !team.getLogoFilename().isBlank()) {
            photoStorageService.deletePhoto(team.getLogoFilename());
            team.setLogoFilename(null);
        }
    }

    public FieldService.PhotoData getLogo(UUID teamId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new NotFoundException("Équipe introuvable"));

        if (team.getLogoFilename() == null || team.getLogoFilename().isBlank()) {
            throw new NotFoundException("Ce club n'a pas encore de logo");
        }

        byte[] bytes = photoStorageService.loadPhoto(team.getLogoFilename());
        if (bytes == null) {
            throw new NotFoundException("Logo introuvable");
        }

        String contentType = photoStorageService.getContentType(team.getLogoFilename());
        return new FieldService.PhotoData(bytes, contentType);
    }
}
