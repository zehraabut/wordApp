const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/english.js');

async function run() {
  console.log("Reading english.js...");
  let content = fs.readFileSync(filePath, 'utf8');
  
  const startIndex = content.indexOf('[');
  const endIndex = content.lastIndexOf(']') + 1;
  const arrayString = content.slice(startIndex, endIndex);
  
  let words;
  try {
    words = eval(`(${arrayString})`);
  } catch (e) {
    console.error("Failed to parse array", e);
    return;
  }

  let updatedCount = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    // Clean up bad MyMemory translations
    if (w.exampleTr && w.exampleTr.startsWith('MYMEMORY WARNING')) {
      w.exampleTr = '';
    }

    if (w.example && (!w.exampleTr || w.exampleTr.trim() === "")) {
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=${encodeURIComponent(w.example)}`;
        const res = await fetch(url).then(r => r.json());
        
        if (res && res[0] && res[0][0] && res[0][0][0]) {
          w.exampleTr = res[0][0][0];
          updatedCount++;
          console.log(`Translated [${i+1}/${words.length}]: ${w.example} -> ${w.exampleTr}`);
        } else {
           console.log(`Failed to translate (no text) at index ${i}: ${w.example}`);
        }
        
        await new Promise(r => setTimeout(r, 100)); // Google GTX API is quite fast
      } catch (err) {
        console.error(`Failed to translate at index ${i}: ${w.example}`, err.message);
        break;
      }
    }
  }

  console.log(`Successfully translated ${updatedCount} new sentences.`);
  
  const newArrayString = JSON.stringify(words, null, 2).replace(/"([^"]+)":/g, '$1:');
  const newContent = content.slice(0, startIndex) + newArrayString + content.slice(endIndex);
  
  fs.writeFileSync(filePath, newContent, 'utf8');
  console.log("english.js updated and saved successfully.");
}

run();
