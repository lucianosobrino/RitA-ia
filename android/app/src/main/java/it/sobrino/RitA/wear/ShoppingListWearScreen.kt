package it.sobrino.RitA.wear

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.wear.compose.material.*
import androidx.wear.compose.material.Checkbox
import androidx.wear.compose.material.Chip
import androidx.wear.compose.material.ScalingLazyColumn
import androidx.wear.compose.material.Text
import androidx.wear.compose.material.Scaffold
import androidx.wear.compose.material.TimeText
import androidx.wear.compose.material.Vignette
import androidx.wear.compose.material.VignettePosition
import java.util.Locale

data class ShoppingItem(val name: String, val isChecked: Boolean)

@Composable
fun ShoppingListWearApp() {
    // State management for the list
    var items by remember { 
        mutableStateOf(listOf(
            ShoppingItem("Latte", false),
            ShoppingItem("Uova", true)
        ))
    }

    ShoppingListWearScreen(
        itemsList = items,
        onToggleItem = { index ->
            items = items.toMutableList().also {
                it[index] = it[index].copy(isChecked = !it[index].isChecked)
            }
        },
        onAddItem = { newItemName ->
            items = items + ShoppingItem(newItemName, false)
        }
    )
}

@Composable
fun ShoppingListWearScreen(
    itemsList: List<ShoppingItem>,
    onToggleItem: (Int) -> Unit,
    onAddItem: (String) -> Unit
) {
    val listState = rememberScalingLazyListState()
    val context = LocalContext.current

    // Voice recognition launcher
    val voiceLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val results = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            val spokenText = results?.get(0) ?: ""
            if (spokenText.isNotEmpty()) {
                sendToLisaAI(spokenText, onAddItem)
            }
        }
    }

    Scaffold(
        timeText = { TimeText() },
        vignette = { Vignette(vignettePosition = VignettePosition.TopAndBottom) },
        positionIndicator = { PositionIndicator(scalingLazyListState = listState) }
    ) {
        Box(modifier = Modifier.fillMaxSize()) {
            ScalingLazyColumn(
                modifier = Modifier.fillMaxSize(),
                state = listState,
                contentPadding = PaddingValues(
                    top = 32.dp,
                    start = 8.dp,
                    end = 8.dp,
                    bottom = 72.dp
                ),
                autoCentering = AutoCenteringParams(itemIndex = 1),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                item {
                    Text(
                        text = "Lista della Spesa",
                        style = MaterialTheme.typography.caption1,
                        modifier = Modifier.padding(bottom = 8.dp)
                    )
                }

                items(itemsList.size) { index ->
                    val item = itemsList[index]
                    ShoppingListItem(
                        item = item,
                        onCheckedChange = { onToggleItem(index) }
                    )
                }
            }

            // Fixed Button at the bottom for Voice Input
            Button(
                onClick = {
                    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault())
                        putExtra(RecognizerIntent.EXTRA_PROMPT, "Cosa vuoi aggiungere?")
                    }
                    voiceLauncher.launch(intent)
                },
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp)
                    .size(ButtonDefaults.DefaultButtonSize),
                colors = ButtonDefaults.buttonColors(backgroundColor = MaterialTheme.colors.primary)
            ) {
                Icon(
                    painter = painterResource(id = android.R.drawable.ic_btn_speak_now),
                    contentDescription = "Voice Input",
                    modifier = Modifier.size(24.dp)
                )
            }
        }
    }
}

/**
 * Handles the transcribed text and updates the list.
 * If the user says "Aggiungi pane", it extracts "pane" and adds it.
 */
fun sendToLisaAI(text: String, onAddItem: (String) -> Unit) {
    val cleanText = text.lowercase(Locale.ROOT)
    val itemToAdd = if (cleanText.startsWith("aggiungi ")) {
        cleanText.removePrefix("aggiungi ").trim()
    } else {
        cleanText
    }
    
    if (itemToAdd.isNotEmpty()) {
        onAddItem(itemToAdd.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.ROOT) else it.toString() })
    }
}

@Composable
fun ShoppingListItem(item: ShoppingItem, onCheckedChange: (Boolean) -> Unit) {
    Chip(
        onClick = { onCheckedChange(!item.isChecked) },
        label = {
            Text(
                text = item.name,
                maxLines = 1,
                style = MaterialTheme.typography.body1
            )
        },
        icon = {
            Checkbox(
                checked = item.isChecked,
                onCheckedChange = onCheckedChange,
                modifier = Modifier.size(24.dp)
            )
        },
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        colors = ChipDefaults.secondaryChipColors()
    )
}
