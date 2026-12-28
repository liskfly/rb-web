import request from "@/request/productionRequest";
/**
 * 不良品管理（Defect）
 */

/** 工序下拉框查询 */
export function QueryOperationDropdown(DefectNo?: string) {
    return request({
        url: "/api/Defect/QueryOperationDropdown",
        method: "post",
        params: DefectNo ? { DefectNo } : {}
    })
}

/** 全部工序下拉查询 */
export function QueryAllSpecDropDown() {
    return request({
        url: "/api/Defect/QueryAllSpecDropDown",
        method: "post"
    })
}

/** 不良主查询 */
export function QueryDefectMain(data: any) {
    return request({
        url: "/api/Defect/QueryDefectMain",
        method: "post",
        data
    })
}

/** 不良明细查询 */
export function QueryDefectDetails(data: any) {
    return request({
        url: "/api/Defect/QueryDefectDetails",
        method: "post",
        params: data
    })
}

/** 扫码不良SN */
export function ScanDefectSN(data: any) {
    return request({
        url: "/api/Defect/ScanDefectSN",
        method: "post",
        params: data
    })
}

/** 不良数据提交 */
export function SubmitDefectData(data: any) {
    return request({
        url: "/api/Defect/SubmitDefectData",
        method: "post",
        data
    })
}

/** 根据工序查找返修代码 */
export function ScrapReasonByProcess(data: any) {
    return request({
        url: "/api/Defect/ScrapReasonByProcess",
        method: "post",
        params:data
    })
}

/** 不良品返修提交 */
export function SubmitRework(data: any) {
    return request({
        url: "/api/Defect/SubmitRework",
        method: "post",
        data
    })
}

/** 不良品领料返修提交 */
export function SubmitMaterialRework(data: any) {
    return request({
        url: "/api/Defect/SubmitMaterialRework",
        method: "post",
        data
    })
}

/** 查询不良品已领物料 */
export function QueryDefectConsumedMaterial(SN: string) {
    return request({
        url: "/api/Defect/QueryDefectConsumedMaterial",
        method: "post",
        params: { SN }
    })
}

/** 退回不良品已领物料 */
export function ReturnDefectConsumedMaterial(data: any) {
    return request({
        url: "/api/Defect/ReturnDefectConsumedMaterial",
        method: "post",
        data
    })
}

/** 不良品报废提交 */
export function SubmitScrap(data: any) {
    return request({
        url: "/api/Defect/SubmitScrap",
        method: "post",
        data
    })
}