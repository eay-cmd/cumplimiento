from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import crud, models, schemas, database, auth
import openpyxl
from openpyxl.styles import Font
from io import BytesIO

router = APIRouter(
    prefix="/logs",
    tags=["logs"],
    responses={404: {"description": "Not found"}},
)

@router.get("/", response_model=List[schemas.AccessLog])
def read_logs(
    skip: int = 0, 
    limit: int = 100, 
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    if current_user.role_name != "admin":
         raise HTTPException(status_code=403, detail="Not authorized")
    return crud.get_access_logs(db, start_date, end_date, skip, limit)

@router.get("/export")
def export_logs(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    if current_user.role_name != "admin":
         raise HTTPException(status_code=403, detail="Not authorized")
         
    logs = crud.get_access_logs(db, start_date, end_date, skip=0, limit=10000)
    
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Bitácora de Accesos"
    
    headers = ["ID", "Usuario", "Rol", "Fecha", "IP Address"]
    ws.append(headers)
    for cell in ws[1]:
        cell.font = Font(bold=True)
        
    for log in logs:
        # Format date
        fecha_str = log.fecha.strftime("%Y-%m-%d %H:%M:%S") if log.fecha else ""
        ws.append([
            log.id,
            log.usuario.username if log.usuario else "Unknown",
            log.usuario.role_name if log.usuario else "",
            fecha_str,
            log.ip_address
        ])
        
    output = BytesIO()
    wb.save(output)
    output.seek(0)
    
    headers_response = {
        'Content-Disposition': 'attachment; filename="bitacora_accesos.xlsx"'
    }
    return Response(content=output.getvalue(), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers=headers_response)
