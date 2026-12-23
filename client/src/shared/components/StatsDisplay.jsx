import { useTranslation } from "react-i18next"

import translateItem from "../utils/translateItem"
function StatsDisplay({stats}) {
    const {t} = useTranslation()
    return (
    <div className="row g-3 mb-4">
        {stats.map((stat, index) => (
            <div className="col-6 col-md-3" key={index}>
                <div className={`ut-stat ut-stat--${index % 4}`}>
                    <div>
                        <p className="ut-stat-label">{translateItem(stat.title, "title", t)}</p>
                        <p className="ut-stat-value">{stat.value}</p>
                    </div>
                    <span className="ut-stat-icon" aria-hidden="true"><i className={`bi ${stat.icon}`}></i></span>
                </div>
            </div>
        ))}
    </div>
    )
}

export default StatsDisplay