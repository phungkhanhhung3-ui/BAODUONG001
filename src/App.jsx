import React, { useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  Wrench,
  Truck,
  AlertTriangle,
  Clock3,
  Bell,
  ShieldCheck,
} from 'lucide-react'

const vehicles = [
  {
    id: 'XE01',
    name: 'Xe tải Hyundai 3.5T',
    plate: '29H-123.45',
    maintenanceCycleDays: 90,
    history: [
      { type: 'Thay dầu động cơ', date: '2026-02-10', note: 'Đã thay dầu và lọc dầu định kỳ.' },
      { type: 'Kiểm tra phanh', date: '2026-01-20', note: 'Bảo dưỡng má phanh trước.' },
      { type: 'Thay ắc quy', date: '2025-12-18', note: 'Thay mới ắc quy 12V.' },
    ],
  },
  {
    id: 'XE02',
    name: 'Xe đầu kéo Howo',
    plate: '15C-678.90',
    maintenanceCycleDays: 120,
    history: [
      { type: 'Sửa chữa động cơ', date: '2026-01-28', note: 'Kiểm tra buồng đốt và thay gioăng nắp máy.' },
      { type: 'Thay lốp', date: '2025-12-30', note: 'Thay 2 lốp sau.' },
      { type: 'Kiểm tra hộp số', date: '2025-11-15', note: 'Bảo dưỡng định kỳ hộp số.' },
    ],
  },
  {
    id: 'XE03',
    name: 'Xe tải Isuzu 1.9T',
    plate: '30A-246.80',
    maintenanceCycleDays: 60,
    history: [
      { type: 'Thay dầu động cơ', date: '2026-03-01', note: 'Đã thay dầu tổng hợp.' },
      { type: 'Kiểm tra lốp', date: '2026-02-14', note: 'Cân chỉnh áp suất lốp.' },
      { type: 'Sửa chữa động cơ', date: '2025-12-10', note: 'Vệ sinh kim phun, kiểm tra hệ thống làm mát.' },
    ],
  },
]

function formatDate(dateStr) {
  return new Intl.DateTimeFormat('vi-VN').format(new Date(dateStr))
}

function daysBetween(fromDate, toDate) {
  const ms = 1000 * 60 * 60 * 24
  return Math.ceil((new Date(toDate) - new Date(fromDate)) / ms)
}

function findLatestEngineRecord(history) {
  const keywords = ['động cơ', 'máy']
  const matches = history.filter((item) => keywords.some((k) => item.type.toLowerCase().includes(k)))
  if (!matches.length) return null
  return [...matches].sort((a, b) => new Date(b.date) - new Date(a.date))[0]
}

function StatCard({ icon, title, value, tone = 'red' }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-icon">{icon}</div>
      <div>
        <p className="muted">{title}</p>
        <h3>{value}</h3>
      </div>
    </div>
  )
}

export default function App() {
  const [query, setQuery] = useState('')

  const result = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return null
    return (
      vehicles.find(
        (vehicle) =>
          vehicle.id.toLowerCase().includes(normalized) ||
          vehicle.plate.toLowerCase().includes(normalized) ||
          vehicle.name.toLowerCase().includes(normalized),
      ) || null
    )
  }, [query])

  const latestEngineRecord = result ? findLatestEngineRecord(result.history) : null

  const nextMaintenanceInfo = useMemo(() => {
    if (!result || !latestEngineRecord) return null
    const nextDate = new Date(latestEngineRecord.date)
    nextDate.setDate(nextDate.getDate() + result.maintenanceCycleDays)
    return {
      nextDate,
      daysLeft: daysBetween(new Date(), nextDate),
    }
  }, [result, latestEngineRecord])

  return (
    <div className="page">
      <div className="container">
        <header className="hero">
          <div className="hero-badge">TTG</div>
          <div>
            <h1>Quản lý bảo dưỡng phương tiện</h1>
            <p>
              Tra cứu nhanh lịch sử sửa chữa, lần thay động cơ gần nhất và số ngày còn lại đến kỳ bảo dưỡng tiếp theo.
            </p>
          </div>
        </header>

        <section className="search-panel card">
          <div className="section-title">
            <Search size={20} />
            <h2>Tìm kiếm xe</h2>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập mã xe, biển số hoặc tên xe. Ví dụ: XE02"
            className="search-input"
          />
          <p className="helper">Gợi ý: XE01, XE02, XE03 hoặc biển số như 15C-678.90</p>
        </section>

        {!query.trim() && (
          <section className="card empty-state">
            Nhập thông tin xe để xem lịch sử bảo dưỡng và thời gian đến hạn tiếp theo.
          </section>
        )}

        {query.trim() && !result && (
          <section className="card warning-box">
            <AlertTriangle size={20} />
            <span>Không tìm thấy xe phù hợp với từ khóa bạn nhập.</span>
          </section>
        )}

        {result && (
          <>
            <section className="stats-grid">
              <StatCard icon={<Truck size={20} />} title="Mã xe" value={result.id} />
              <StatCard icon={<ShieldCheck size={20} />} title="Biển số" value={result.plate} />
              <StatCard
                icon={<CalendarDays size={20} />}
                title="Chu kỳ bảo dưỡng"
                value={`${result.maintenanceCycleDays} ngày`}
              />
              <StatCard
                icon={<Bell size={20} />}
                title="Đến hạn tiếp theo"
                value={nextMaintenanceInfo ? formatDate(nextMaintenanceInfo.nextDate) : 'Chưa xác định'}
                tone="amber"
              />
            </section>

            <section className="content-grid">
              <article className="card">
                <div className="section-title">
                  <Wrench size={20} />
                  <h2>Tra cứu bảo dưỡng động cơ</h2>
                </div>

                {latestEngineRecord ? (
                  <div className="info-stack">
                    <div className="info-box soft-red">
                      <p className="muted">Lần sửa chữa / thay động cơ gần nhất</p>
                      <h3>{latestEngineRecord.type}</h3>
                      <p className="inline-info">
                        <CalendarDays size={16} /> {formatDate(latestEngineRecord.date)}
                      </p>
                    </div>

                    <div className="info-box soft-amber">
                      <p className="muted">Thời gian đến kỳ tiếp theo</p>
                      <h3>
                        {nextMaintenanceInfo?.daysLeft >= 0
                          ? `Còn ${nextMaintenanceInfo.daysLeft} ngày nữa`
                          : `Đã quá hạn ${Math.abs(nextMaintenanceInfo?.daysLeft || 0)} ngày`}
                      </h3>
                      <p className="muted">Ngày dự kiến: {nextMaintenanceInfo ? formatDate(nextMaintenanceInfo.nextDate) : 'Chưa xác định'}</p>
                    </div>

                    <div className="info-box">
                      <p className="muted">Ghi chú kỹ thuật</p>
                      <p>{latestEngineRecord.note}</p>
                    </div>
                  </div>
                ) : (
                  <p className="helper">Xe này chưa có dữ liệu sửa chữa hoặc thay động cơ.</p>
                )}
              </article>

              <article className="card">
                <div className="section-title">
                  <Clock3 size={20} />
                  <h2>Lịch sử sửa chữa</h2>
                </div>
                <div className="history-list">
                  {result.history.map((item) => (
                    <div className="history-item" key={`${item.type}-${item.date}`}>
                      <div>
                        <h4>{item.type}</h4>
                        <p>{item.note}</p>
                      </div>
                      <span className="history-date">{formatDate(item.date)}</span>
                    </div>
                  ))}
                </div>
              </article>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
