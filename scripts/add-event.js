#!/usr/bin/env node
/**
 * コマンドラインからカレンダーアプリにイベントを追加するスクリプト
 * 
 * 使用方法:
 * node scripts/add-event.js "イベント名" "2025-01-15"
 * node scripts/add-event.js "会議" "2025-01-15" "14:00" "60分"
 */

const fs = require('fs').promises;
const path = require('path');
const os = require('os');

// Electronアプリのイベントファイルパスを取得
function getEventsFilePath() {
  const userDataPath = path.join(
    os.homedir(),
    'Library',
    'Application Support',
    'mycalender',
    'events.json'
  );
  return userDataPath;
}

// 日付文字列をパース（YYYY-MM-DD形式）
function parseDate(dateStr) {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    throw new Error(`無効な日付形式: ${dateStr}。YYYY-MM-DD形式で入力してください。`);
  }
  return dateStr; // YYYY-MM-DD形式をそのまま返す
}

// イベントを追加
async function addEvent(eventName, dateStr, timeStr = null, durationStr = null) {
  const eventsFilePath = getEventsFilePath();
  const dateKey = parseDate(dateStr);
  
  // 時間情報がある場合はイベント名に追加
  let fullEventName = eventName;
  if (timeStr) {
    fullEventName = `${timeStr} ${fullEventName}`;
  }
  if (durationStr) {
    fullEventName = `${fullEventName} (${durationStr})`;
  }
  
  try {
    // 既存のイベントを読み込む
    let events = {};
    try {
      const data = await fs.readFile(eventsFilePath, 'utf-8');
      events = JSON.parse(data);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
      // ファイルが存在しない場合は空のオブジェクトを使用
    }
    
    // イベントを追加
    if (!events[dateKey]) {
      events[dateKey] = [];
    }
    events[dateKey].push(fullEventName);
    
    // ファイルに保存
    await fs.mkdir(path.dirname(eventsFilePath), { recursive: true });
    await fs.writeFile(eventsFilePath, JSON.stringify(events, null, 2), 'utf-8');
    
    console.log(`✓ イベントを追加しました: ${dateKey} - ${fullEventName}`);
    return true;
  } catch (error) {
    console.error('エラー:', error.message);
    process.exit(1);
  }
}

// メイン処理
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('使用方法: node scripts/add-event.js "イベント名" "YYYY-MM-DD" [時刻] [時間]');
    console.log('');
    console.log('例:');
    console.log('  node scripts/add-event.js "会議" "2025-01-15"');
    console.log('  node scripts/add-event.js "会議" "2025-01-15" "14:00"');
    console.log('  node scripts/add-event.js "会議" "2025-01-15" "14:00" "60分"');
    process.exit(1);
  }
  
  const [eventName, dateStr, timeStr, durationStr] = args;
  await addEvent(eventName, dateStr, timeStr, durationStr);
}

main();

