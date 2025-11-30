import React, { useState, useEffect } from 'react';
import { EventInputModal, ConfirmModal } from './Modal';
import { loadEvents, saveEvents, watchEvents } from '../utils/eventStorage';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState({});
  const [showEventModal, setShowEventModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [eventToDelete, setEventToDelete] = useState({ dateKey: null, index: null, eventName: '' });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // 月の最初の日と最後の日を取得
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // 前月へ
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  // 次月へ
  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // 今日に戻る
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // 日付のキーを生成（YYYY-MM-DD形式）
  const getDateKey = (day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // イベントを追加
  const addEvent = async (day, eventText) => {
    const dateKey = getDateKey(day);
    const newEvents = {
      ...events,
      [dateKey]: [...(events[dateKey] || []), eventText],
    };
    setEvents(newEvents);
    await saveEvents(newEvents);
  };

  // イベントを削除
  const removeEvent = async (dateKey, index) => {
    const newEvents = { ...events };
    if (newEvents[dateKey]) {
      newEvents[dateKey] = newEvents[dateKey].filter((_, i) => i !== index);
      if (newEvents[dateKey].length === 0) {
        delete newEvents[dateKey];
      }
    }
    setEvents(newEvents);
    await saveEvents(newEvents);
  };

  // 初期読み込みとファイル監視
  useEffect(() => {
    const initializeEvents = async () => {
      const loadedEvents = await loadEvents();
      setEvents(loadedEvents);
    };
    
    initializeEvents();
    
    // ファイル変更を監視
    const unwatch = watchEvents((updatedEvents) => {
      setEvents(updatedEvents);
    });
    
    return () => {
      if (unwatch) unwatch();
    };
  }, []);

  // カレンダーの日付セルを生成
  const renderCalendarDays = () => {
    const days = [];
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];

    // 曜日ヘッダー
    dayNames.forEach((dayName) => {
      days.push(
        <div key={`header-${dayName}`} className="calendar-day-header">
          {dayName}
        </div>
      );
    });

    // 空白セル（月初めの空白）
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // 日付セル
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = getDateKey(day);
      const dayEvents = events[dateKey] || [];
      const isToday =
        day === new Date().getDate() &&
        month === new Date().getMonth() &&
        year === new Date().getFullYear();

      days.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? 'today' : ''}`}
          onClick={() => {
            setSelectedDay(day);
            setShowEventModal(true);
          }}
        >
          <div className="day-number">{day}</div>
          <div className="day-events">
            {dayEvents.map((event, index) => (
              <div
                key={index}
                className="event-item"
                title="クリックして削除"
                onClick={(e) => {
                  e.stopPropagation();
                  setEventToDelete({ dateKey, index, eventName: event });
                  setShowConfirmModal(true);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                <span className="event-text">{event}</span>
                <span className="event-delete-icon">×</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={goToPreviousMonth} className="nav-button">
          ← 前月
        </button>
        <h2 className="calendar-title">
          {year}年{month + 1}月
        </h2>
        <button onClick={goToNextMonth} className="nav-button">
          次月 →
        </button>
      </div>
      <button onClick={goToToday} className="today-button">
        今日に戻る
      </button>
      <div className="calendar-grid">{renderCalendarDays()}</div>
      
      <EventInputModal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        onSubmit={(eventText) => {
          if (selectedDay !== null) {
            addEvent(selectedDay, eventText);
          }
        }}
        title="イベントを追加"
        placeholder="イベントを入力してください"
      />
      
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={() => {
          if (eventToDelete.dateKey !== null && eventToDelete.index !== null) {
            removeEvent(eventToDelete.dateKey, eventToDelete.index);
          }
        }}
        message={`「${eventToDelete.eventName}」を削除しますか？`}
      />
    </div>
  );
};

export default Calendar;

