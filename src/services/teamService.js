import { db, Team, TeamMember } from "../db/database";

export const teamService = {
  // ==========================================
  // CREA SQUADRA
  // ==========================================
  createTeam: async (name, userId, logo = null) => {
    try {
      console.log("🏆 Creazione squadra:", name);

      const team = new Team(name, userId, logo);
      const teamId = await db.teams.add(team);

      console.log("✅ Squadra creata, ID:", teamId);
      console.log("🎫 Codice invito:", team.inviteCode);

      // Crea primo membro (admin)
      const adminMember = new TeamMember(teamId, userId, "admin");
      await db.teamMembers.add(adminMember);

      console.log("✅ Utente aggiunto come admin della squadra");

      return { teamId, inviteCode: team.inviteCode };
    } catch (error) {
      console.error("❌ Errore creazione squadra:", error);
      throw error;
    }
  },

  // ==========================================
  // UNISCITI A SQUADRA (con codice invito)
  // ==========================================
  joinTeam: async (inviteCode, userId, requestedRole) => {
    try {
      console.log("🎫 Richiesta accesso con codice:", inviteCode);

      // Trova squadra
      const team = await db.teams
        .where("inviteCode")
        .equals(inviteCode)
        .first();

      if (!team) {
        throw new Error("Codice invito non valido");
      }

      console.log("✅ Squadra trovata:", team.name);

      // Verifica se già membro
      const existing = await db.teamMembers
        .where("[teamId+userId]")
        .equals([team.id, userId])
        .first();

      if (existing) {
        throw new Error("Sei già membro di questa squadra");
      }

      // Crea richiesta (pending)
      const member = new TeamMember(team.id, userId, "pending", requestedRole);
      await db.teamMembers.add(member);

      console.log("✅ Richiesta accesso inviata");

      return { teamId: team.id, teamName: team.name };
    } catch (error) {
      console.error("❌ Errore join squadra:", error);
      throw error;
    }
  },

  // ==========================================
  // GET SQUADRE UTENTE
  // ==========================================
  getUserTeams: async (userId) => {
    try {
      const memberships = await db.teamMembers
        .where("userId")
        .equals(userId)
        .toArray();

      const teams = await Promise.all(
        memberships.map(async (membership) => {
          const team = await db.teams.get(membership.teamId);
          return {
            ...team,
            role: membership.role,
            status: membership.status,
          };
        })
      );

      return teams.filter((t) => t.status === "active");
    } catch (error) {
      console.error("❌ Errore caricamento squadre:", error);
      throw error;
    }
  },

  // ==========================================
  // GET TEAM DETAILS
  // ==========================================
  getTeamDetails: async (teamId) => {
    try {
      const team = await db.teams.get(teamId);
      if (!team) throw new Error("Squadra non trovata");

      const members = await db.teamMembers
        .where("teamId")
        .equals(teamId)
        .toArray();

      const membersWithUsers = await Promise.all(
        members.map(async (member) => {
          const user = await db.users
            .where("uid")
            .equals(member.userId)
            .first();
          return { ...member, user };
        })
      );

      return {
        ...team,
        members: membersWithUsers,
        memberCount: membersWithUsers.filter((m) => m.status === "active")
          .length,
        pendingCount: membersWithUsers.filter((m) => m.status === "pending")
          .length,
      };
    } catch (error) {
      console.error("❌ Errore dettagli squadra:", error);
      throw error;
    }
  },

  // ==========================================
  // APPROVA MEMBRO
  // ==========================================
  approveMember: async (memberId, role) => {
    try {
      await db.teamMembers.update(memberId, {
        role: role,
        status: "active",
        approvedAt: new Date().toISOString(),
      });
      console.log("✅ Membro approvato");
    } catch (error) {
      console.error("❌ Errore approvazione membro:", error);
      throw error;
    }
  },

  // ==========================================
  // RIFIUTA/RIMUOVI MEMBRO
  // ==========================================
  removeMember: async (memberId) => {
    try {
      await db.teamMembers.delete(memberId);
      console.log("✅ Membro rimosso");
    } catch (error) {
      console.error("❌ Errore rimozione membro:", error);
      throw error;
    }
  },

  // ==========================================
  // GET RUOLO UTENTE IN SQUADRA
  // ==========================================
  getUserRoleInTeam: async (teamId, userId) => {
    try {
      const membership = await db.teamMembers
        .where("[teamId+userId]")
        .equals([teamId, userId])
        .first();

      return membership ? membership.role : null;
    } catch (error) {
      console.error("❌ Errore get ruolo:", error);
      return null;
    }
  },
};
