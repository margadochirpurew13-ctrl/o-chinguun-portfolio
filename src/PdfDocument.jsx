import { DEFAULT_PROFILE, filled, getScope, showDate } from "./content";
import "./print.css";

/** Сурагчдын холбоонд өгөх албан ёсны тодорхойлолт. Хэвлэхэд зөвхөн энэ хэсэг гарна. */
export default function PdfDocument({ profile, hero, achievements }) {
  const count = (s) => achievements.filter((a) => getScope(a) === s).length;
  const today = new Date().toLocaleDateString("sv");
  const info = [
    ["Овог, нэр", profile.fullName],
    ["Нас", filled(profile.age) && `${profile.age} настай`],
    ["Сургууль", profile.school],
    ["Анги", profile.grade],
    ["Агентлаг / Клуб", profile.agency],
    ["Өөрийн утас", profile.phone],
    ["Эцэг эхийн утас", profile.parentPhone],
    ["И-мэйл", profile.email],
  ];

  return (
    <div className="print-doc-paper">
      <div className="print-doc-header">
        <div className="print-doc-title-area">
          <div className="print-doc-org">{profile.documentOrg || DEFAULT_PROFILE.documentOrg}</div>
          <h1>{profile.documentTitle || DEFAULT_PROFILE.documentTitle}</h1>
          <div className="print-doc-info-grid">
            {info.map(([k, v]) => <div key={k}><strong>{k}:</strong> {filled(v) || "—"}</div>)}
          </div>
        </div>
        {hero.heroImage ? (
          <img src={hero.heroImage} alt={profile.fullName} className="print-doc-photo" />
        ) : (
          <div className="print-doc-photo-placeholder">Цээж зураг</div>
        )}
      </div>

      {filled(profile.bio) && (
        <p className="print-doc-bio"><strong>Товч танилцуулга: </strong>{profile.bio}</p>
      )}

      <div className="print-doc-summary">
        <div><strong>Нийт амжилт:</strong> {achievements.length}</div>
        <div><strong>Олон улсын:</strong> {count("Олон улсын")}</div>
        <div><strong>Улсын хэмжээнд:</strong> {count("Улсын хэмжээнд")}</div>
        <div><strong>Огноо:</strong> {today}</div>
      </div>

      <table className="print-doc-table">
        <thead>
          <tr>
            <th style={{ width: 34 }}>№</th>
            <th style={{ width: 78 }}>Огноо</th>
            <th style={{ width: 112 }}>Төрөл</th>
            <th style={{ width: 92 }}>Хамрах хүрээ</th>
            <th>Тэмцээн, наадам / Эвентийн нэр</th>
            <th style={{ width: 135 }}>Авсан шагнал</th>
          </tr>
        </thead>
        <tbody>
          {achievements.map((a, i) => (
            <tr key={a.id}>
              <td>{i + 1}</td>
              <td>{showDate(a)}</td>
              <td>{a.eventType || "Тэмцээн / Уралдаан"}</td>
              <td>{getScope(a)}</td>
              <td>
                <strong>{a.title}</strong>
                {filled(a.type) && ` (${a.type})`}
                {filled(a.location) && `, ${a.location}`}
              </td>
              <td><strong>{a.award}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="print-doc-footer">
        <div>Тодорхойлолт гаргасан: ______________________</div>
        <div>Баталгаажуулсан огноо: {today}</div>
      </div>
    </div>
  );
}
