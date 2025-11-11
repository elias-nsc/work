import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    DialogContentText,
    Box,
} from '@material-ui/core'
import { StyledTitle, StyledButtons, StyledInputs } from './style'
import { BootstrapTextField, useStyles } from '../../formRelDrop/style'
import { sendEmailApi } from '../../../../api'
import { PLHUB } from '../../../../api/axios'

export default forwardRef(function FormSendEmail(props, ref) {
    const { selectedWorkspaces, disabled } = props
    const [open, setOpen] = useState(false)
    const [emailList, setEmailList] = useState('')
    const [emailBody, setEmailBody] = useState('')
    const [sendEnabled, setSendEnabled] = useState(false)
    const classes = useStyles()

    useImperativeHandle(ref, () => ({
        childHandleOpen: () => {
            handleClickOpen()
        },
        childHandleClose: () => {
            handleClose()
        }
    }))

    useEffect(() => {
        setSendEnabled(emailList.length > 0 && emailBody.length > 0)
    }, [emailList, emailBody])

    // Formatar o corpo do email com os workspaces selecionados
    useEffect(() => {
        if (selectedWorkspaces.length > 0 && open) {
            const formattedBody = formatWorkspacesEmailBody(selectedWorkspaces)
            setEmailBody(formattedBody)
        }
    }, [selectedWorkspaces, open])

    function formatWorkspacesEmailBody(workspaces) {
        let body = '<h3>Selected Workspaces Information</h3>\n\n'
        
        workspaces.forEach((workspace, index) => {
            body += `<h4>Workspace ${index + 1}:</h4>\n`
            body += `<b>Source:</b> ${workspace.source}<br>\n`
            body += `<b>Alias:</b> ${workspace.alias || 'N/A'}<br>\n`
            body += `<b>Template:</b> ${workspace.workspace || 'N/A'}<br>\n`
            body += `<b>Creation CL:</b> ${workspace.cl || 'N/A'}<br>\n`
            body += `<b>P4 Port:</b> ${workspace.p4port || 'N/A'}<br>\n`
            body += `<b>Status:</b> ${workspace.enable ? 'Enabled' : 'Disabled'}<br>\n`
            body += '<br>\n'
        })

        return body
    }

    function handleClickOpen() {
        if (!disabled) {
            setOpen(true)
        }
    }

    function handleClose(e, reason) {
        if (reason !== 'backdropClick') {
            setOpen(false)
            setEmailList('')
            setEmailBody('')
        }
    }

    async function handleSend() {
        if (sendEnabled) {
            try {
                const emailArray = emailList.split(',').map(email => email.trim()).filter(email => email.length > 0)
                await sendEmailApi(emailArray, 'Workspaces Information', emailBody)
                // Feedback de sucesso
                alert('Email sent successfully!')
                handleClose()
            } catch (error) {
                console.error('Error sending email:', error)
                alert('Error sending email. Please try again.')
            }
        }
    }

    return (
        <>
            <button
                data-testid="send_email_button"
                className="button-primary"
                onClick={handleClickOpen}
                disabled={disabled}
                style={{
                    opacity: disabled ? 0.6 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer'
                }}
            >
                + Send Email
            </button>

            <Dialog
                PaperProps={{
                    style: { borderRadius: 16 },
                }}
                open={open}
                onClose={(e, reason) => handleClose(e, reason)}
                aria-labelledby="form-dialog-title"
                maxWidth="md"
                fullWidth
            >
                <DialogTitle
                    id="form-dialog-title"
                    style={{
                        color: '#3A36DB',
                        boxShadow: '0px 1px 0px #ECECEE',
                        height: '80px',
                        margin: '0px',
                        padding: '0px',
                        paddingTop: '11px',
                        paddingLeft: '16px',
                    }}
                >
                    <StyledTitle>
                        <span data-testid="get_send_email_title">Send Workspaces Information</span>
                        <img
                            data-testid="get_close_send_email"
                            src={PLHUB + "icons/close.svg"}
                            alt="closeIcon"
                            onClick={() => handleClose()}
                        />
                    </StyledTitle>
                    <Box
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        paddingTop="10px"
                    >
                        <DialogContentText 
                            id="form-dialog-subtitle"
                            data-testid="get_send_email_subtitle"
                            style={{
                                font: 'normal normal 600 14px/14px proxima-nova'
                            }}>
                            Sending information for {selectedWorkspaces.length} selected workspace(s)
                        </DialogContentText>
                    </Box>
                </DialogTitle>

                <DialogContent>
                    <StyledInputs>
                        <BootstrapTextField
                            style={{ width: "100%", marginBottom: '20px' }}
                            id="email_recipients"
                            type="text"
                            value={emailList}
                            onChange={(e) => setEmailList(e.target.value)}
                            onPaste={(e) => setEmailList(e.target.value)}
                            title="Email recipients"
                            placeholder="Insert email addresses separated by commas"
                            label="Email Recipients"
                            variant="outlined"
                            InputLabelProps={{
                                classes: {
                                    formControl: classes.inputRoot,
                                    shrink: classes.shrink,
                                },
                            }}
                            inputProps={{
                                "data-testid": "email_recipients_input",
                            }}
                        />
                        
                        <BootstrapTextField
                            style={{ width: "100%" }}
                            id="email_body"
                            multiline
                            minRows={8}
                            type="text"
                            value={emailBody}
                            onChange={(e) => setEmailBody(e.target.value)}
                            title="Email body"
                            placeholder="Email body will be auto-generated with selected workspaces information"
                            label="Email Body"
                            variant="outlined"
                            InputLabelProps={{
                                classes: {
                                    formControl: classes.inputRoot,
                                    shrink: classes.shrink,
                                },
                            }}
                            inputProps={{
                                "data-testid": "email_body_textarea",
                            }}
                        />
                    </StyledInputs>
                </DialogContent>
                <DialogActions>
                    <StyledButtons>
                        <button
                            data-testid="cancel_send_email"
                            className="button-secondary"
                            onClick={() => handleClose()}
                        >
                            Cancel
                        </button>
                        <button
                            data-testid="confirm_send_email"
                            className="button-primary"
                            onClick={handleSend}
                            disabled={!sendEnabled}
                        >
                            Send Email
                        </button>
                    </StyledButtons>
                </DialogActions>
            </Dialog>
        </>
    )
})