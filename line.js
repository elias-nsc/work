import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import {
    delProjectTableWorkspaceApi,
    updateProjectTableWorkspaceApi,
} from '../../../../../api'
import FormConfirmDelete from '../../formConfirmDelete'
import { StyledLine } from './style'
import { Select, InputBase, FormControl, MenuItem } from '@material-ui/core'
import { makeStyles, withStyles } from '@material-ui/core/styles'
import FormControlLabel from '@material-ui/core/FormControlLabel'
import Checkbox from '@material-ui/core/Checkbox'
import FormConfirmWorkspaceEnabledChange from '../../formConfirmWorkspaceEnabledChange'
import { PLHUB } from '../../../../../api/axios'
import { sourceList } from '../../../../../public/utils/index'

const useStyles = makeStyles((theme) => ({
    root: {
        width: '100%',
    },
}))

const BootstrapInput = withStyles((theme) => ({
    root: {
        'label + &': {
            marginTop: theme.spacing(3),
        },
    },
    input: {
        color: 'var(--text-color-primary)',
        background: 'var(--input-color)',
        border: '2px solid var(--text-color-placeholder)',
        borderRadius: '16px',
        height: '34px',
        width: '100%',
        margin: '0',
        fontSize: '16px',
        lineHeight: '34px',
        letterSpacing: '0px',
        textAlign: 'left',
        textIndent: '15px',
        position: 'relative',
        padding: '0',
        '&:focus': {
            borderRadius: '16px',
            outline: 'none',
            border: '2px solid var(--input-border-focus)',
            background: 'var(--input-color)',
        },
    },
}))(InputBase)

export default function LineWorkspaceBranch(props) {
    const { identifier, item, onSelectionChange, isSelected } = props

    const [showEdit, setShowEdit] = useState(false)
    const [showWorkspaceConfirm, setShowWorkspaceConfirm] = useState(false)
    const [source, setSource] = useState(item.source)
    const [alias, setAlias] = useState(item.alias)
    const [workspace, setWorkspace] = useState(item.workspace)
    const [cl, setCL] = useState(item.cl?.toString() || '')
    const [p4port, setP4port] = useState(item.p4port)
    const [enable, setEnable] = useState(item.enable)
    const [errorLengthAlias, setErrorLengthAlias] = useState(false)
    const [errorLengthTemplate, setErrorLengthTemplate] = useState(false)
    const [errorLengthCl, setErrorLengthCl] = useState(false)
    const [errorTypeCl, setErrorTypeCl] = useState(false)
    const [addEnabled, setAddEnabled] = useState(true)

    const classes = useStyles()

    // Função para lidar com seleção do checkbox
    const handleSelectionChange = (event) => {
        if (onSelectionChange) {
            onSelectionChange(item.id, event.target.checked)
        }
    }

    function validation() {
        if (alias.length > 400) {
            setErrorLengthAlias(true)
        } else {
            setErrorLengthAlias(false)
        }
        if (workspace.length > 400) {
            setErrorLengthTemplate(true)
        } else {
            setErrorLengthTemplate(false)
        }
        if (cl.length > 18) {
            setErrorLengthCl(true)
        } else {
            setErrorLengthCl(false)
        }
        if (
            cl !== '' &&
            (isNaN(parseInt(cl)) ||
                parseInt(cl).toString().length !== cl.length)
        ) {
            setErrorTypeCl(true)
        } else {
            setErrorTypeCl(false)
        }
    }

    useEffect(() => {
        setAddEnabled(
            source.length > 0 &&
                alias.length > 0 &&
                workspace.length > 0 &&
                cl.length > 0 &&
                !errorLengthAlias &&
                !errorLengthTemplate &&
                !errorLengthCl &&
                !errorTypeCl
        )
    }, [
        source,
        alias,
        workspace,
        cl,
        errorLengthAlias,
        errorLengthTemplate,
        errorLengthCl,
        errorTypeCl,
    ])

    useEffect(() => {
        validation()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [source, alias, workspace, cl])

    useEffect(() => {
        if (item && item?.source) {
            setSource(item.source)
            setAlias(item.alias)
            setWorkspace(item.workspace)
            setCL(item.cl?.toString() || '')
            setP4port(item.p4port)
            setEnable(item.enable)
        }
    }, [item])

    function cancelEdit() {
        setShowEdit(false)
        setShowWorkspaceConfirm(false)
        setSource(item.source)
        setAlias(item.alias)
        setWorkspace(item.workspace)
        setCL(item.cl?.toString() || '')
        setP4port(item.p4port)
        setEnable(item.enable)
    }

    const handleChange = (event) => {
        setEnable(event.target.checked)
    }

    const handleSourceChange = (event) => {
        setSource(event.target.value)
    }

    const handlePortChange = (event) => {
        if (!isNaN(event.target.value)) {
            setP4port(event.target.value)
        }
    }

    function delCustomField(project, id) {
        delProjectTableWorkspaceApi(project, id)
            .then(() => {
                props.refreshTableWorkspace()
                setShowEdit(false)
            })
            .catch((error) => console.error(error))
    }

    function updateCustomField(addDisabled = false) {
        let _enable = enable
        if (addDisabled) {
            item.enable = false
            setEnable(false)
            _enable = false
        }

        updateProjectTableWorkspaceApi(
            item.project,
            item.id,
            source.trim(),
            alias.trim(),
            workspace.trim(),
            cl.toString().trim().split('_')[0],
            p4port,
            _enable
        )
            .then(() => {
                setSource(source.trim())
                setAlias(alias.trim())
                setWorkspace(workspace.trim())
                setCL(cl.toString().trim().split('_')[0])
                setP4port(p4port)
                setEnable(_enable)
                props.refreshTableWorkspace()
                setShowEdit(false)
            })
            .catch((error) => {
                if (
                    error.response &&
                    error.response.data &&
                    error.response.data.message
                ) {
                    // TODO: change response to have a status code
                    if (
                        error.response.data.message ===
                        'Operation failed. The system only supports one workspace enabled for each source.'
                    ) {
                        setShowWorkspaceConfirm(true)
                    }
                }
            })
    }

    function renderLine() {
        return (
            <tr>
                <td>
                    <FormControlLabel
                        control={
                            <Checkbox
                                inputProps={{
                                    'data-testid': `select_workspace_${identifier}`,
                                }}
                                title="Select workspace"
                                checked={isSelected || false}
                                onChange={handleSelectionChange}
                                name="selected"
                                color="primary"
                            />
                        }
                    />
                </td>
                <td
                    title={item.source}
                    data-testid={`get_source_template_${identifier}`}
                >
                    {sourceList[item.source] !== undefined
                        ? sourceList[item.source]
                        : item.source}
                </td>
                <td
                    title={item.alias}
                    data-testid={`get_alias_template_${identifier}`}
                >
                    {item.alias ? (
                        <>
                            <span>{item.alias}</span>
                        </>
                    ) : (
                        ''
                    )}
                </td>
                <td
                    data-testid={`get_workspace_template_${identifier}`}
                    title={item.workspace}
                >
                    {item.workspace}
                </td>
                <td
                    data-testid={`get_cl_template_${identifier}`}
                    title={item.cl}
                >
                    {item.cl}
                </td>
                <td
                    data-testid={`get_p4_port_template_${identifier}`}
                    title={item.p4port}
                >
                    {item.p4port}
                </td>
                <td
                    data-testid={`get_enabled_template_${identifier}`}
                    title={item.enable?.toString()}
                >
                    <FormControlLabel
                        disabled
                        control={
                            <Checkbox checked={item.enable} name="checkedE" />
                        }
                    />
                </td>
                <td>
                    <Image
                        id="editIcon"
                        data-testid={`get_edit_template_${identifier}_button`}
                        src={
                            PLHUB
                                ? PLHUB + 'icons/edit.svg'
                                : '/icons/edit.svg'
                        }
                        alt="Edit icon"
                        width={22}
                        height={22}
                        onClick={() => setShowEdit(true)}
                    />
                </td>
                <td>
                    <FormConfirmDelete
                        identifier={`template_${identifier}`}
                        delCustomField={() =>
                            delCustomField(item.project, item.id)
                        }
                    />
                </td>
            </tr>
        )
    }

    function renderEditLink() {
        return (
            <tr>
                <td>
                    <FormControlLabel
                        control={
                            <Checkbox
                                inputProps={{
                                    'data-testid': `select_workspace_edit_${identifier}`,
                                }}
                                title="Select workspace"
                                checked={isSelected || false}
                                onChange={handleSelectionChange}
                                name="selected"
                                color="primary"
                            />
                        }
                    />
                </td>
                <td>
                    <Select
                        value={source}
                        onChange={handleSourceChange}
                        title="Source"
                        placeholder="Select a source to your field here"
                        disabled
                        label="Source"
                        inputProps={{
                            name: 'source',
                            id: 'outlined-source-native-simple',
                        }}
                    >
                        <MenuItem value="workspace_1">1st Template</MenuItem>
                        <MenuItem value="workspace_2">2nd Template</MenuItem>
                    </Select>
                </td>
                <td>
                    <input
                        type="text"
                        data-testid="get_alias_input"
                        placeholder="Insert a alias to your field here"
                        title="Template alias"
                        value={alias}
                        onChange={(e) => setAlias(e.target.value)}
                        onPaste={(e) => setAlias(e.target.value)}
                    />
                </td>
                <td>
                    <input
                        type="text"
                        data-testid="get_template_input"
                        placeholder="Insert a template to your field here"
                        title="P4 Template"
                        value={workspace}
                        onChange={(e) => setWorkspace(e.target.value)}
                        onPaste={(e) => setWorkspace(e.target.value)}
                    />
                </td>
                <td>
                    <input
                        id="cl"
                        data-testid="get_creation_cl_input"
                        type="text"
                        value={cl}
                        onChange={(e) => setCL(e.target.value)}
                        onPaste={(e) => setCL(e.target.value)}
                        title="CL Number"
                        placeholder="Insert a cl to your field here"
                    />
                </td>
                <td>
                    <FormControl variant="outlined">
                        <Select
                            value={p4port}
                            data-testid="get_p4_port_select"
                            onChange={handlePortChange}
                            input={<BootstrapInput />}
                            placeholder="1716"
                            label="P4 Port"
                            title="P4 Port"
                            inputProps={{
                                name: 'p4port',
                                id: 'outlined-p4port-native-simple',
                            }}
                        >
                            <MenuItem
                                data-testid="get_select_1716_port"
                                value={1716}
                            >
                                1716
                            </MenuItem>
                            <MenuItem
                                data-testid="get_select_1750_port"
                                value={1750}
                            >
                                1750
                            </MenuItem>
                        </Select>
                    </FormControl>
                </td>
                <td>
                    <FormControlLabel
                        control={
                            <Checkbox
                                inputProps={{
                                    'data-testid': 'get_status_select',
                                }}
                                title="Status"
                                checked={enable}
                                onChange={handleChange}
                                name="enable"
                                color="primary"
                            />
                        }
                    />
                </td>
                <td>
                    <button
                        data-testid="get_save_edit_template_button"
                        className="button-primary"
                        onClick={() => updateCustomField()}
                        disabled={!addEnabled}
                    >
                        Save
                    </button>

                    <FormConfirmWorkspaceEnabledChange
                        updateWorkspace={() => updateCustomField(true)}
                        openMacro={showWorkspaceConfirm}
                        sourceMacro={source}
                        cancel={() => cancelEdit()}
                    />
                </td>
                <td>
                    <button
                        data-testid="get_cancel_edit_template_button"
                        className="button-secondary"
                        onClick={() => cancelEdit()}
                    >
                        Cancel
                    </button>
                </td>
            </tr>
        )
    }

    return <StyledLine>{showEdit ? renderEditLink() : renderLine()}</StyledLine>
}