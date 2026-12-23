import { useContext, useState} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import '../../../styles/home.scss'
import CompactBanner from '../components/CompactBanner.jsx'
import StatsDisplay from '../../../shared/components/StatsDisplay.jsx'
import Table from '../../../shared/components/Table.jsx'
import FormModal from '../../../shared/components/Form/FormModal.jsx'
import useFetchingData from '../../../shared/hooks/useFetchingData'
import translateItem from '../../../shared/utils/translateItem'
import { AppContext } from '../../../app/App'

function Home() {
    const {user, setLoading} = useContext(AppContext)
    const [recentTasks, setRecentTasks] = useState([])
    const [stats, setStats] = useState([])
    const {t} = useTranslation()

    const navigate = useNavigate()
    const [modalTask, setModalState] = useState({
        task: [],
        title: '',
        textMessage: ''
    })

    const tableTitle = t('home.recentTasks')
    const tableStats = ['#', t('task.title'), t('task.status'), t('task.priority'), t('task.dueDate')]
    const tableFieldKeys = ['#', 'title', 'status', 'priority', 'dueDate']
    const tableTasks = recentTasks.map(task=>({
        allStats: task,
        displayedStats: [task.id, task.title, task.status, task.priority || '-', task.dueDate],
    }))
    const buttonsData = [
        {type: 'light', content: <i className="bi bi-eye"></i>, modalTitle: 'View Task', modalMessage: ''},
        {type: 'light', content: <i className="bi bi-pencil-square"></i>, modalTitle: 'Quick Update', modalMessage: t('common.update')}
    ]
    const noDataMessage = <span>{t('home.noTaskClick')} <Link to='/tasks/new' className="text-primary">{t('common.here')}</Link> {t('home.toCreate')}</span>    
    const loadData = useFetchingData(user, 'home', 'render', setLoading, [setRecentTasks, setStats], {})

    return (
        user? 
        /* With Login */
        <>
            <div className="ut-page">
                <div className="ut-page-head">
                    <div>
                        <h1>{t('home.welcome', {name: user})}</h1>
                        <p>{t('home.subtitle')}</p>
                    </div>
                    <div className="d-flex gap-2">
                        <button className="btn ut-btn-note btn-lg" onClick={()=>{navigate('/tasks/new')}}>
                            <i className="bi bi-plus-lg me-2"></i>{t('home.postTask')}
                        </button>
                        <button className="btn ut-btn-ghost btn-lg" onClick={()=> {navigate('/profile')}}>{t('home.viewProfile')}</button>
                    </div>
                </div>

                <StatsDisplay stats={stats}/>
                
                <Table title={tableTitle} 
                stats={tableStats} 
                fieldKeys={tableFieldKeys}
                tasks={tableTasks}
                buttonsData={buttonsData}
                noDataMessage={noDataMessage}
                modalFunc={setModalState}/>
            </div>
            <FormModal id="formModal" {...modalTask} fetchingFunction={loadData}/>
            <CompactBanner tasks={recentTasks.filter(task => task.status !== 'Completed' && task.status !== 'Canceled')}/>
        </> :

        /* Without Login */
        <>
        <section className="ut-hero">
            <div className="container ut-hero-grid">
                <div>
                    <h1 className="fade-in">{t('home.hero.title')}</h1>
                    <p className="lead fade-in delay-1">{t('home.hero.subtitle')}</p>
                    <div className="ut-hero-actions fade-in delay-2">
                        <button className="btn ut-btn-note btn-lg px-4" onClick={()=>{navigate('/register')}}>
                            {t('home.hero.getStarted')}
                        </button>
                        <button className="btn ut-btn-ghost btn-lg px-4" onClick={()=>{navigate('/login')}}>
                            {t('nav.signIn')}
                        </button>
                    </div>
                </div>

                {/* a few notes pinned to the board: what the app is about, at a glance */}
                <div className="ut-board" aria-hidden="true">
                    <div className="ut-note ut-note--a">
                        <span className="ut-note-tag">{translateItem('Schoolwork', 'category', t)}</span>
                        <span className="ut-note-title">{t('home.board.note1')}</span>
                        <span className="ut-note-foot"><span>{t('home.board.due1')}</span><span>{t('home.board.high')}</span></span>
                    </div>
                    <div className="ut-note ut-note--b">
                        <span className="ut-note-tag">{translateItem('Housework', 'category', t)}</span>
                        <span className="ut-note-title">{t('home.board.note2')}</span>
                        <span className="ut-note-foot"><span>{t('home.board.due2')}</span><span>$45</span></span>
                    </div>
                    <div className="ut-note ut-note--c">
                        <span className="ut-note-tag">{translateItem('Other', 'category', t)}</span>
                        <span className="ut-note-title">{t('home.board.note3')}</span>
                        <span className="ut-note-foot"><span>{t('home.board.done')}</span><i className="bi bi-check2-circle"></i></span>
                    </div>
                </div>
            </div>
        </section>

        <section className="ut-section">
            <div className="container">
                <div className="ut-section-head">
                    <h2>{t('home.why.title')}</h2>
                    <p>{t('home.why.subtitle')}</p>
                </div>
                <div className="row g-4">
                    {[1, 2, 3].map((n) => (
                        <div className="col-md-4" key={n}>
                            <div className="card ut-card ut-feature">
                                <h3>{t(`home.why.feature${n}Title`)}</h3>
                                <p>{t(`home.why.feature${n}Desc`)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        <section className="ut-section pt-0">
            <div className="container">
                <div className="ut-section-head">
                    <h2>{t('home.howItWorks.title')}</h2>
                </div>
                <div className="ut-steps">
                    {[1, 2, 3].map((n) => (
                        <div className="ut-step" key={n}>
                            <h3>{t(`home.howItWorks.step${n}Title`)}</h3>
                            <p>{t(`home.howItWorks.step${n}Desc`)}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        <section className="ut-section pt-0">
            <div className="container">
                <div className="ut-cta">
                    <div>
                        <h2>{t('home.cta.title')}</h2>
                        <p>{t('home.cta.subtitle')}</p>
                    </div>
                    <button className="btn ut-btn-note btn-lg px-4" onClick={()=>{navigate('/register')}}>
                        {t('home.cta.signUpFree')}
                    </button>
                </div>
            </div>
        </section>
        </>
    )
}

export default Home
