import {useNavigate} from "react-router-dom"
import { useState, useContext} from "react"
import { useTranslation } from "react-i18next"

import '../../../styles/form.scss'
import FormFields from "./FormFields.jsx"
import translateItem from "../../utils/translateItem.js"
import { usePreviousPath } from "../../hooks/usePreviousPath.js"
import { onlyPublicRoutes } from "../../../app/router.jsx"
import { AppContext } from "../../../app/App.jsx"
import { showToast } from "../../utils/toast.jsx"
import { validateAllInputs} from "../../utils/validateInput.js"
import { createInputObject, createNullInputObject } from "../../utils/createInitialState.js"


function FormBuilder({ title, description, inputs, submitText, apiFunction, externalFunction, externalData}) {
    const {setUser, setCategoriesList} = useContext(AppContext)
    // An input can set `initial` to start with a value other than empty (e.g. a checkbox ticked by default)
    const [data, setData] = useState(()=> ({
        ...createNullInputObject(inputs),
        ...Object.fromEntries(inputs.filter((input) => input.initial !== undefined).map((input) => [input.purpose, input.initial]))
    }))
    const [errors, setErrors] = useState(()=> (createNullInputObject(inputs)))
    const navigate = useNavigate()
    const previousPathRef  = usePreviousPath()
    const {t} = useTranslation()
    const [prevExternalData, setPrevExternalData] = useState(externalData)

    if (externalData !== prevExternalData) {
        setPrevExternalData(externalData)
        if (externalData && Object.keys(externalData).length > 0) {
            setData(prev => ({...prev, ...externalData}))
        }
    }
    const handleSubmit = async (e) => {
        e.preventDefault()
        let newErrors
        if (title === 'Register'){
            newErrors = validateAllInputs(inputs, data, setErrors, true)
        } else {
            newErrors = validateAllInputs(inputs, data, setErrors, false)
        }

        let skip = false
        Object.entries(newErrors).forEach((arr)=>{
            const err = arr[1]
            if (err){
                showToast(t('toast.invalidFields'), err, 'warning')
                skip = true
            }
        })
        if (skip) {
            return
        }
        const res = await apiFunction(data)
        if (res.success){
            if (res.requiresTwoFactor){
                externalFunction(res.userId, res.email, 'twoFactor')
                showToast(t('server.state.otpSent'), t('auth.login.twoFactorPrompt'), 'success')
                return
            }
            if (res.token){
                localStorage.setItem('token', res.token)
                localStorage.setItem('user', res.username)
                localStorage.setItem('categories', res.categories)
                setCategoriesList(res.categories)
                setUser(res.username)
            }
            const currentUndefinedRoutes = onlyPublicRoutes.map((route)=>route.path)
            if (currentUndefinedRoutes.includes(previousPathRef.current)){
                navigate('/')
            } else {
                navigate(-1)
            }
            showToast(res.state, res.message, 'success')
        } else {
            if (title === 'Log in') setErrors(createInputObject(inputs, translateItem(res.message, 'message', t)))
            showToast(res.state, res.message)
        } 
    }

    const handleSuggest = async () => {
        if (externalFunction) await externalFunction(data)
    }

    return (
        <form onSubmit={handleSubmit} className="auth-form fade-in-up">
            <div className="ut-form-head">
              <h1>{translateItem(title, 'title', t)}</h1>
              <small>
                {description}
              </small>
            </div>
            <FormFields inputs={inputs} errors = {errors} setErrors={setErrors} data={data} setData={setData} title={title} readOnly={false}/>  
            <div className="d-flex justify-content-end gap-2 px-4 pb-3">
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => { navigate(-1)}}
                >
                    {t('common.cancel')}
                </button>
                {title === "Post a New Task" && (
                    <button type="button" className="btn btn-outline-warning" onClick={handleSuggest}>
                        <i className="bi bi-stars me-1"></i>
                        {t('task.suggest')}
                    </button>
                )}
                <button type="submit" className="btn btn-dark px-4">
                    {submitText}
                </button>
            </div>  
        </form>
    )
}

export default FormBuilder