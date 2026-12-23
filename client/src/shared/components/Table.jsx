import { useTranslation } from "react-i18next"

import translateItem from "../utils/translateItem"

function Table({title, stats=[], fieldKeys=[], tasks=[], buttonsData=[], noDataMessage, modalFunc}) {
    const {t} = useTranslation()
    return (
        <div className="card ut-card mb-4">
            <div className="card-header">
                <h5>{title}</h5>
            </div>
            <div className="card-body">
                <div className="table-responsive">
                    <table className="table ut-table table-hover">
                        <thead>
                            <tr>
                                {stats.map((title, index)=><th key={index}>{title}</th>)}
                                <th>{t('table.actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                            tasks.length > 0 ?
                            tasks.map((task)=>(
                                <tr key={task.displayedStats[0]}>
                                    {task.displayedStats.map((taskStat, index)=>(
                                        <td key={index}>
                                            {fieldKeys[index]==='status'?
                                            <span className={`ut-pill ut-pill--${taskStat === "Completed" ? "done" : taskStat === "Pending" ? "pending" : taskStat === "Canceled"? "cancel" : "progress"}`}>
                                                {translateItem(taskStat, "status", t)}
                                            </span>: 
                                            fieldKeys[index] === 'priority'?
                                            <span className={`ut-pill ut-pill--${taskStat === "High" ? "high" : taskStat === "Medium" ? "medium":"low"}`}>
                                                {translateItem(taskStat, "priority", t)}
                                            </span>:
                                            <div>{typeof taskStat === 'string' && taskStat.length > 25? (taskStat.substring(0, 23) + '...'): taskStat}</div>}
                                        </td>
                                    ))}
                                    <td>
                                        <div className="ut-actions">
                                            {buttonsData.map((btn, i)=>(
                                                <button
                                                key={i} 
                                                type="button"
                                                className={`btn ut-icon-btn${btn.type === "danger" ? " ut-icon-btn--danger" : ""}`}
                                                aria-label={btn.modalTitle}
                                                data-bs-toggle="modal"
                                                data-bs-target="#formModal"
                                                onClick={(()=>modalFunc({task : task.allStats, title: btn.modalTitle, textMessage: btn.modalMessage}))}>
                                                    {btn.content}
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                                )):
                                <tr>
                                <td colSpan={stats.length+2}>
                                    {noDataMessage}
                                </td>
                                </tr>
                            }
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default Table