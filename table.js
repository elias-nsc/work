import React, { useEffect, useRef, useState } from 'react'
import {
    StyledTableWorkspace,
} from './style'
import {
    getProjectTableWorkspaceApi,
    addProjectTableWorkspaceApi,
} from '../../../../api'
import FormAddWorkspaceBranch from './formAddWorkspaceBranch'
import FormSendEmail from './formSendEmail'
import LineWorkspaceBranch from './lineWorkspaceBranch'
import { contains } from '../../../../public/utils/index'

export default function TableWorkspaceBranch(props) {
    const { project } = {
        ...props,
    }
   
    const [tableList, setTableList] = useState([])
    const [tableListFiltered, setTableListFiltered] = useState([])
    const [searchValue, setSearchValue] = useState('')
    const [openWorkspaceConfirm, setOpenWorkspaceConfirm] = useState(false)
    const [openWorkspaceError, setOpenWorkspaceError] = useState(false)
    const [selectedWorkspaces, setSelectedWorkspaces] = useState([])
    const formAddWorkspaceBranchRef = useRef(null)
    const formSendEmailRef = useRef(null)

    useEffect(() => {
        searchFilterTableWorkspace(searchValue)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tableList])

    useEffect(() => {
        if (project) {
            getProjectTableWorkspaceApi(project)
                .then((result) => result.data ? setTableList(result.data.sort(orderWorkspaceList)) : setTableList([]))
                .catch((error) => console.error(error))
        }
    }, [project])

    function orderWorkspaceList(a,b){
        if (parseInt(a.source.split('_')[1]) < parseInt(b.source.split('_')[1])){
            return -1;
        }
        if (parseInt(a.source.split('_')[1]) > parseInt(b.source.split('_')[1])){
            return 1;
        }
        return 0;
    }

    // Função para lidar com seleção/deseleção de workspaces
    function handleWorkspaceSelection(workspaceId, isSelected) {
        setSelectedWorkspaces(prev => {
            if (isSelected) {
                return [...prev, workspaceId]
            } else {
                return prev.filter(id => id !== workspaceId)
            }
        })
    }

    // Função para obter workspaces selecionados com dados completos
    function getSelectedWorkspacesData() {
        return tableList.filter(item => selectedWorkspaces.includes(item.id))
    }

    function renderTableHeaderWorkspace() {
        return (
            <thead>
                <tr>
                    <th data-testid="get_table_select">Select</th>
                    <th data-testid="get_table_source">Source</th>
                    <th data-testid="get_table_alias">Alias</th>
                    <th data-testid="get_table_template">Template</th>
                    <th data-testid="get_table_creation_cl">Creation CL</th>
                    <th data-testid="get_table_p4_port">P4 Port</th>
                    <th data-testid="get_table_status">Enable</th>
                    <th data-testid="get_table_workspace_edit">Edit</th>
                    <th data-testid="get_table_workspace_delete">Delete</th>
                </tr>
            </thead>
        )
    }
    
    function renderTableDataWorkspace() {
        return (
            <tbody>
                {tableListFiltered.map((item, index) => (
                    <LineWorkspaceBranch
                        key={index}
                        identifier={index}
                        item={item}
                        refreshTableWorkspace={refreshTableWorkspace}
                        onSelectionChange={handleWorkspaceSelection}
                        isSelected={selectedWorkspaces.includes(item.id)}
                    />
                ))}
            </tbody>
        )
    }
    
    function addCustomWorkspace(source, alias, template, cl, p4port, enable) {
        addProjectTableWorkspaceApi(project, source.trim(), alias.trim(), template.trim(), cl.trim().split("_")[0], p4port, enable)
            .then(() => {
                refreshTableWorkspace()
                setOpenWorkspaceConfirm(false)
                if (formAddWorkspaceBranchRef.current) {
                    formAddWorkspaceBranchRef.current.childHandleClose()
                }
            })
            .catch((error) => {
                if (error.response && error.response.data && error.response.data.message) {
                    // TODO: change response to have a status code
                    if (error.response.data.message === 'Operation failed. The system only supports one workspace enabled for each source.') {
                        setOpenWorkspaceConfirm(true)
                    }
                    else {
                        setOpenWorkspaceError(true)
                    }
                } else {
                    setOpenWorkspaceError(true)
                }
                console.error(error)
            })
    }

    function searchFilterTableWorkspace(value) {
        setSearchValue(value)
        if (value.length > 0) {
            setTableListFiltered(
                [...tableList.filter((item) => contains(item, value, ['source', 'alias', 'workspace', 'cl', 'p4port']))]
            )
        } else {
            setTableListFiltered(tableList)
        }
    }

    function refreshTableWorkspace() {
        getProjectTableWorkspaceApi(project)
            .then((result) => result.data ? setTableList(result.data.sort(orderWorkspaceList)) : setTableList([]))
            .catch((error) => console.error(error))
    }

    function _setOpenWorkspaceConfirm() {
        setOpenWorkspaceError(false)
        setOpenWorkspaceConfirm(false)
    }

    function getLatestWorkspace(){
        var valid_ws = [...Array(31).keys()].map(x => ++x);
        var currente_user_ws = tableList.map(function(item, index){
            if (item.source){
                return parseInt(item.source.split('_')[1])
            }
            return null
        }).filter(Boolean)
        let difference = valid_ws.filter(x => !currente_user_ws.includes(x));
        var min_not_used_ws = Math.min.apply(Math, difference);
        return min_not_used_ws
    }

    return (
        <StyledTableWorkspace>
            <div className="header">
                <span id="title" data-testid="get_workspaces">Workspaces</span>
                <input
                    placeholder="Search a link here"
                    id="inputSearch"
                    data-testid="get_search_template"
                    value={searchValue}
                    onChange={(e) =>
                        searchFilterTableWorkspace(e.target.value)
                    }
                    onPaste={(e) =>
                        searchFilterTableWorkspace(e.target.value)
                    }
                />
                <FormAddWorkspaceBranch
                    addCustomWorkspace={(source, alias, template, cl, p4port, enable) =>
                        addCustomWorkspace(source, alias, template, cl, p4port, enable)
                    }
                    openFormConfirmWorkspaceEnabledChange={openWorkspaceConfirm}
                    openWorkspaceErrorMacro={openWorkspaceError}
                    setError={ (open) => setOpenWorkspaceError(open)}
                    setFalseToWorkspaceConfirm={ () => _setOpenWorkspaceConfirm()}
                    currentSource={getLatestWorkspace()}
                    ref={formAddWorkspaceBranchRef}
                />
                
                <FormSendEmail
                    selectedWorkspaces={getSelectedWorkspacesData()}
                    disabled={selectedWorkspaces.length === 0}
                    ref={formSendEmailRef}
                />

            </div>
            <div className="customFieldsTable">
                <table>
                    {renderTableHeaderWorkspace()}
                    {renderTableDataWorkspace()}
                </table>
            </div>
        </StyledTableWorkspace>
    )
}