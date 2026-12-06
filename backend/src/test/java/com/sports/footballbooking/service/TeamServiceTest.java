package com.sports.footballbooking.service;

import com.sports.footballbooking.dto.CreateTeamRequest;
import com.sports.footballbooking.dto.TeamResponse;
import com.sports.footballbooking.entity.Team;
import com.sports.footballbooking.entity.TeamMember;
import com.sports.footballbooking.entity.User;
import com.sports.footballbooking.repository.TeamMemberRepository;
import com.sports.footballbooking.repository.TeamRepository;
import com.sports.footballbooking.repository.UserRepository;
import jakarta.ws.rs.ForbiddenException;
import jakarta.ws.rs.NotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TeamServiceTest {

    @Mock
    private TeamRepository teamRepository;

    @Mock
    private TeamMemberRepository teamMemberRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TeamService teamService;

    private User captain;
    private User admin;
    private Team team;
    private UUID teamId;
    private UUID captainId;
    private UUID adminId;

    @BeforeEach
    void setUp() throws Exception {
        teamId = UUID.randomUUID();
        captainId = UUID.randomUUID();
        adminId = UUID.randomUUID();

        captain = new User("captain@example.com", "hash", "Capitaine", "Hakimi", null, User.Role.PLAYER);
        setId(captain, captainId);

        admin = new User("commune@taroudant.ma", "hash", "Commune", "Taroudant", null, User.Role.ADMIN);
        setId(admin, adminId);

        team = new Team("Atlas Lions", "Equipe nationale");
        setId(team, teamId);
    }

    private void setId(Object entity, UUID id) throws Exception {
        Field idField = entity.getClass().getSuperclass().getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(entity, id);
    }

    @Test
    @DisplayName("Capitaine crée une équipe et devient automatiquement CAPTAIN")
    void testCreateTeamAsCaptain() {
        CreateTeamRequest req = new CreateTeamRequest("Taroudant FC", "Club local", 7);
        when(userRepository.findById(captainId)).thenReturn(Optional.of(captain));

        TeamResponse res = teamService.createTeam(captainId, req);

        assertNotNull(res);
        assertEquals("Taroudant FC", res.name());
        assertEquals(7, res.maxMembers());
        assertEquals(1, res.members().size());
        assertEquals(TeamMember.TeamRole.CAPTAIN, res.members().get(0).role());
        verify(teamRepository, times(1)).persist(any(Team.class));
        verify(teamMemberRepository, times(1)).persist(any(TeamMember.class));
    }

    @Test
    @DisplayName("Un compte ADMIN ne peut pas créer une équipe joueur -> 403 Forbidden")
    void testAdminCannotCreateTeam() {
        CreateTeamRequest req = new CreateTeamRequest("Commune FC", null, 5);
        when(userRepository.findById(adminId)).thenReturn(Optional.of(admin));

        assertThrows(ForbiddenException.class, () -> teamService.createTeam(adminId, req));
        verify(teamRepository, never()).persist(any(Team.class));
    }

    @Test
    @DisplayName("Consultation d'une équipe par un non-membre -> 404 NotFound")
    void testNonMemberCannotViewTeamDetails() {
        when(teamMemberRepository.isMember(teamId, adminId)).thenReturn(false);

        assertThrows(NotFoundException.class, () -> teamService.getTeamDetails(teamId, adminId));
    }
}
