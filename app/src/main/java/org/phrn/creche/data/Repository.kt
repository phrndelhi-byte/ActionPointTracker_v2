package org.phrn.creche.data

object AppRepository {
    var currentUser: User? = null

    val users = mutableListOf(
        User(
            userId = "usr_admin",
            name = "National Program Director (PHRN)",
            username = "admin",
            role = "Administrator",
            clusterAssignments = "All",
            email = "phrn.delhi@gmail.com",
            activeStatus = true,
            canApprove = true
        ),
        User(
            userId = "usr_coord1",
            name = "Debabrata Mohapatra",
            username = "coord1",
            role = "Cluster Coordinator",
            clusterAssignments = "Rayagada, Koraput",
            email = "debabrata.coord@phrn.org",
            activeStatus = true,
            canApprove = true
        ),
        User(
            userId = "usr_sup1",
            name = "Tulasi Sabar",
            username = "sup1",
            role = "Crèche Supervisor",
            clusterAssignments = "Rayagada",
            email = "tulasi.sup@phrn.org",
            activeStatus = true
        )
    )

    val creches = mutableListOf(
        Creche(
            crecheId = "CR-REG-01",
            crecheName = "Dangadiha Community Crèche",
            clusterId = "cls_01",
            clusterName = "Rayagada",
            supervisorId = "usr_sup1",
            supervisorName = "Tulasi Sabar",
            latitude = 19.1738,
            longitude = 83.4165
        ),
        Creche(
            crecheId = "CR-REG-02",
            crecheName = "Kurli Village Crèche",
            clusterId = "cls_01",
            clusterName = "Rayagada",
            supervisorId = "usr_sup1",
            supervisorName = "Tulasi Sabar",
            latitude = 19.2451,
            longitude = 83.3892
        ),
        Creche(
            crecheId = "CR-KPT-01",
            crecheName = "Laxmipur Model Crèche",
            clusterId = "cls_02",
            clusterName = "Koraput",
            supervisorId = "usr_sup2",
            supervisorName = "Damayanti Nayak",
            latitude = 18.9954,
            longitude = 83.0234
        )
    )

    val visits = mutableListOf(
        Visit(
            visitId = "VST-2026-001",
            crecheId = "CR-REG-01",
            crecheName = "Dangadiha Community Crèche",
            clusterId = "cls_01",
            clusterName = "Rayagada",
            visitDate = "2026-10-15",
            visitingUserId = "usr_sup1",
            visitingUserName = "Tulasi Sabar",
            observations = "Good attendance of 18 children. Nutrition stock verified and weighing scale functioning well.",
            createdAt = "2026-10-15T10:30:00Z"
        )
    )

    val actionPoints = mutableListOf(
        ActionPoint(
            actionPointId = "AP-2026-001",
            crecheId = "CR-REG-01",
            crecheName = "Dangadiha Community Crèche",
            clusterId = "cls_01",
            visitId = "VST-2026-001",
            visitDate = "2026-10-15",
            description = "Repair roof leakage near the ration storage corner.",
            createdById = "usr_sup1",
            createdByName = "Tulasi Sabar",
            createdAt = "2026-10-15T10:35:00Z",
            status = "RESOLVED",
            resolvedAt = "2026-10-20T14:20:00Z",
            resolvedByName = "Tulasi Sabar"
        ),
        ActionPoint(
            actionPointId = "AP-2026-002",
            crecheId = "CR-REG-02",
            crecheName = "Kurli Village Crèche",
            clusterId = "cls_01",
            visitId = "VST-2026-001",
            visitDate = "2026-11-02",
            description = "Coordinate with ASHA worker for weekly follow-up of MAM children.",
            createdById = "usr_admin",
            createdByName = "National Program Director (PHRN)",
            createdAt = "2026-11-02T11:10:00Z",
            status = "OPEN"
        )
    )

    fun getAccessibleCreches(user: User?): List<Creche> {
        if (user == null) return emptyList()
        if (user.role == "Administrator" || user.clusterAssignments.equals("All", ignoreCase = true)) {
            return creches
        }
        val clusters = user.clusterAssignments.split(",").map { it.trim().lowercase() }
        return creches.filter { c -> clusters.contains(c.clusterName.lowercase()) }
    }
}
