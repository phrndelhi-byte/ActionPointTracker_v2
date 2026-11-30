package org.phrn.creche

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.ContextCompat
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.phrn.creche.data.*
import java.text.SimpleDateFormat
import java.util.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            CrecheAppTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainAppNavHost()
                }
            }
        }
    }
}

@Composable
fun CrecheAppTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Color(0xFF047857),
            secondary = Color(0xFF0D9488),
            background = Color(0xFFF8FAFC)
        ),
        content = content
    )
}

@Composable
fun MainAppNavHost() {
    var currentUser by remember { mutableStateOf<User?>(null) }
    var currentTab by remember { mutableStateOf("dashboard") }

    if (currentUser == null) {
        LoginScreen(onLoginSuccess = { user ->
            currentUser = user
        })
    } else {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Column {
                            Text("Crèche Initiatives Tracker", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            Text("phrn.delhi@gmail.com • ${currentUser?.role}", fontSize = 11.sp, color = Color(0xFFA7F3D0))
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = Color(0xFF065F46)),
                    actions = {
                        Button(
                            onClick = { currentUser = null },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF047857))
                        ) {
                            Text("Logout", fontSize = 12.sp, color = Color.White)
                        }
                    }
                )
            },
            bottomBar = {
                NavigationBar(containerColor = Color(0xFF0F172A)) {
                    NavigationBarItem(
                        selected = currentTab == "dashboard",
                        onClick = { currentTab = "dashboard" },
                        icon = { Text("🏠", fontSize = 16.sp) },
                        label = { Text("Home", fontSize = 10.sp, color = Color.White) }
                    )
                    NavigationBarItem(
                        selected = currentTab == "directory",
                        onClick = { currentTab = "directory" },
                        icon = { Text("📍", fontSize = 16.sp) },
                        label = { Text("Directory", fontSize = 10.sp, color = Color.White) }
                    )
                    NavigationBarItem(
                        selected = currentTab == "visit",
                        onClick = { currentTab = "visit" },
                        icon = { Text("📝", fontSize = 16.sp) },
                        label = { Text("Visit", fontSize = 10.sp, color = Color.White) }
                    )
                    NavigationBarItem(
                        selected = currentTab == "tracker",
                        onClick = { currentTab = "tracker" },
                        icon = { Text("📋", fontSize = 16.sp) },
                        label = { Text("Tracker", fontSize = 10.sp, color = Color.White) }
                    )
                    NavigationBarItem(
                        selected = currentTab == "reports",
                        onClick = { currentTab = "reports" },
                        icon = { Text("📊", fontSize = 16.sp) },
                        label = { Text("Reports", fontSize = 10.sp, color = Color.White) }
                    )
                }
            }
        ) { paddingValues ->
            Box(modifier = Modifier.padding(paddingValues)) {
                when (currentTab) {
                    "dashboard" -> DashboardScreen(currentUser!!, onNavigate = { currentTab = it })
                    "directory" -> DirectoryScreen(currentUser!!)
                    "visit" -> RecordVisitScreen(currentUser!!, onNavigate = { currentTab = it })
                    "tracker" -> TrackerScreen(currentUser!!)
                    "reports" -> ReportsScreen(currentUser!!)
                }
            }
        }
    }
}

@Composable
fun LoginScreen(onLoginSuccess: (User) -> Unit) {
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF065F46))
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = Color.White)
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("Crèche Initiatives", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color(0xFF065F46))
                Text("Odisha Tribal Project (PHRN)", fontSize = 12.sp, color = Color.Gray)
                Spacer(modifier = Modifier.height(16.dp))

                OutlinedTextField(
                    value = username,
                    onValueChange = { username = it },
                    label = { Text("Username (admin, coord1, sup1)") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth()
                )

                if (error.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(error, color = Color.Red, fontSize = 12.sp)
                }

                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {
                        val matched = AppRepository.users.find { it.username.equals(username.trim(), ignoreCase = true) }
                        if (matched != null) {
                            AppRepository.currentUser = matched
                            onLoginSuccess(matched)
                        } else {
                            error = "Invalid username. Try 'admin', 'coord1', or 'sup1'."
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Sign In")
                }

                Spacer(modifier = Modifier.height(12.dp))
                Text("User data stored securely for phrn.delhi@gmail.com", fontSize = 10.sp, color = Color.Gray)
            }
        }
    }
}

@Composable
fun DashboardScreen(user: User, onNavigate: (String) -> Unit) {
    val creches = AppRepository.getAccessibleCreches(user)
    val visits = AppRepository.visits
    val actionPoints = AppRepository.actionPoints

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Color(0xFF065F46))) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Welcome, ${user.name}", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    Text("Role: ${user.role} • Clusters: ${user.clusterAssignments}", fontSize = 12.sp, color = Color(0xFFA7F3D0))
                }
            }
        }

        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MetricCard("Crèches", "${creches.size}", Modifier.weight(1f))
                MetricCard("Visits", "${visits.size}", Modifier.weight(1f))
                MetricCard("Action Points", "${actionPoints.size}", Modifier.weight(1f))
            }
        }

        item {
            Button(onClick = { onNavigate("visit") }, modifier = Modifier.fillMaxWidth()) {
                Text("Record New Field Visit")
            }
        }
    }
}

@Composable
fun MetricCard(title: String, value: String, modifier: Modifier = Modifier) {
    Card(modifier = modifier, colors = CardDefaults.cardColors(containerColor = Color.White)) {
        Column(modifier = Modifier.padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(title, fontSize = 11.sp, color = Color.Gray)
            Text(value, fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color(0xFF065F46))
        }
    }
}

@Composable
fun DirectoryScreen(user: User) {
    val context = LocalContext.current
    val creches = AppRepository.getAccessibleCreches(user)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items(creches) { creche ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(creche.crecheName, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text("Cluster: ${creche.clusterName} • Supervisor: ${creche.supervisorName}", fontSize = 12.sp, color = Color.Gray)
                    Spacer(modifier = Modifier.height(8.dp))
                    Button(onClick = {
                        if (creche.latitude != null && creche.longitude != null) {
                            val uri = Uri.parse("geo:${creche.latitude},${creche.longitude}?q=${creche.latitude},${creche.longitude}(${creche.crecheName})")
                            val intent = Intent(Intent.ACTION_VIEW, uri)
                            context.startActivity(intent)
                        }
                    }) {
                        Text("Navigate with Google Maps")
                    }
                }
            }
        }
    }
}

@Composable
fun RecordVisitScreen(user: User, onNavigate: (String) -> Unit) {
    val creches = AppRepository.getAccessibleCreches(user)
    var selectedCreche by remember { mutableStateOf(creches.firstOrNull()) }
    var observations by remember { mutableStateOf("") }
    var actionDesc by remember { mutableStateOf("") }
    var successMsg by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Record Field Visit", fontSize = 18.sp, fontWeight = FontWeight.Bold)
            OutlinedTextField(
                value = observations,
                onValueChange = { observations = it },
                label = { Text("Visit Observations *") },
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = actionDesc,
                onValueChange = { actionDesc = it },
                label = { Text("Action Point (Optional)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(8.dp))
            Button(onClick = {
                if (selectedCreche != null && observations.isNotEmpty()) {
                    val visit = Visit(
                        visitId = "VST-${System.currentTimeMillis()}",
                        crecheId = selectedCreche!!.crecheId,
                        crecheName = selectedCreche!!.crecheName,
                        clusterId = selectedCreche!!.clusterId,
                        clusterName = selectedCreche!!.clusterName,
                        visitDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()),
                        visitingUserId = user.userId,
                        visitingUserName = user.name,
                        observations = observations,
                        createdAt = Date().toString()
                    )
                    AppRepository.visits.add(visit)
                    if (actionDesc.isNotEmpty()) {
                        AppRepository.actionPoints.add(
                            ActionPoint(
                                actionPointId = "AP-${System.currentTimeMillis()}",
                                crecheId = selectedCreche!!.crecheId,
                                crecheName = selectedCreche!!.crecheName,
                                clusterId = selectedCreche!!.clusterId,
                                visitId = visit.visitId,
                                visitDate = visit.visitDate,
                                description = actionDesc,
                                createdById = user.userId,
                                createdByName = user.name,
                                createdAt = Date().toString(),
                                status = "OPEN"
                            )
                        )
                    }
                    successMsg = "Visit saved successfully!"
                    observations = ""
                    actionDesc = ""
                }
            }) {
                Text("Save & Submit Visit")
            }
            if (successMsg.isNotEmpty()) {
                Text(successMsg, color = Color(0xFF047857), fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun TrackerScreen(user: User) {
    val aps = AppRepository.actionPoints

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items(aps) { ap ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White)) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(ap.actionPointId, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text(ap.status, fontWeight = FontWeight.Bold, color = Color(0xFF047857))
                    }
                    Text(ap.crecheName, fontSize = 12.sp, color = Color.Gray)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(ap.description, fontSize = 13.sp)
                }
            }
        }
    }
}

@Composable
fun ReportsScreen(user: User) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Reports & Data Export", fontSize = 18.sp, fontWeight = FontWeight.Bold)
        Card(colors = CardDefaults.cardColors(containerColor = Color.White)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("User Data Destination:", fontWeight = FontWeight.Bold)
                Text("phrn.delhi@gmail.com", color = Color(0xFF047857))
                Spacer(modifier = Modifier.height(8.dp))
                Button(onClick = {
                    // Export trigger simulation
                }) {
                    Text("Export Excel / CSV Report")
                }
            }
        }
    }
}
