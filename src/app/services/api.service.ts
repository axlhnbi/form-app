import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient, private authService: AuthService) {}

    private getHeaders(isMultipart: boolean = false): HttpHeaders {
        const token = this.authService.getToken();
        const headers = new HttpHeaders({
            Authorization: token ? `Bearer ${token}` : ''
        });
        return isMultipart ? headers : headers.set('Content-Type', 'application/json');
    }

    getForms(): Observable<any> {
        return this.http.get(`${this.apiUrl}/forms`, { headers: this.getHeaders() });
    }

    getForm(id: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/forms/${id}`, { headers: this.getHeaders() });
    }

    createForm(form: any, file?: File): Observable<any> {
        const formData = new FormData();
        formData.append('title', form.title?.trim() || '');
        formData.append('subtitle', form.subtitle?.trim() || '');
        formData.append('description', form.description?.trim() || '');
        if (file) {
            formData.append('banner', file);
        } else if (form.banner_url?.trim()) {
            formData.append('banner_url', form.banner_url.trim());
        }
        formData.append('is_active', String(form.is_active));

        return this.http.post(`${this.apiUrl}/forms`, formData, { headers: this.getHeaders(true) });
    }

    updateForm(id: number, form: any, file?: File): Observable<any> {
        const formData = new FormData();
        if (form.title?.trim()) formData.append('title', form.title.trim());
        if (form.subtitle?.trim()) formData.append('subtitle', form.subtitle.trim());
        if (form.description?.trim()) formData.append('description', form.description.trim());
        if (file) {
            formData.append('banner', file);
        } else if (form.banner_url?.trim()) {
            formData.append('banner_url', form.banner_url.trim());
        }
        formData.append('is_active', String(form.is_active));

        return this.http.put(`${this.apiUrl}/forms/${id}`, formData, { headers: this.getHeaders(true) });
    }

    deleteForm(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/forms/${id}`, { headers: this.getHeaders() });
    }

    checkIsFormHadResponse(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/forms/check/${id}`, {}, { headers: this.getHeaders() });
    }

    duplicateForm(form_id: any): Observable<any> {
        const body = {
            form_id
        };
        return this.http.post(`${this.apiUrl}/forms/duplicate`, body, { headers: this.getHeaders(true) });
    }

    getQuestions(formId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/forms/${formId}/questions`, { headers: this.getHeaders() });
    }

    getQuestion(id: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/questions/${id}`, { headers: this.getHeaders() });
    }

    createQuestion(formId: number, question: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/forms/${formId}/questions`, { ...question, formId }, { headers: this.getHeaders() });
    }

    updateQuestion(id: number, question: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/questions/${id}`, question, { headers: this.getHeaders() });
    }

    updateQuestionOrder(ids: any): Observable<any>{
        return this.http.patch(`${this.apiUrl}/questions/order_index`, ids, { headers: this.getHeaders() });
    }

    deleteQuestion(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/questions/${id}`, { headers: this.getHeaders() });
    }

    getResponses(formId: number): Observable<any> {
        return this.http.get(`${this.apiUrl}/response-answers/responses/${formId}`, { headers: this.getHeaders() });
    }

    getResponseAnswersByFormId(formId: number): Observable<any>{
        return this.http.get(`${this.apiUrl}/response-answers/response_answer/${formId}`, { headers: this.getHeaders() });
    }

    getInputFormData(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/input-form/answer/${data.id}`, 
        { response_id: data.response_id },
        { headers: this.getHeaders() }
        );
    }

    updateAnswer(data: any): Observable<any>{
      return this.http.put(`${this.apiUrl}/response-answers/responses`, data, { headers: this.getHeaders() });
    }

    deleteAnswer(response_id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/response-answers/responses/${response_id}`, { headers: this.getHeaders() });
    }
    
    getUserProfile(): Observable<any>{
        return this.http.get(`${this.apiUrl}/profile`, { headers: this.getHeaders() });
    }

    updateUserImage(profile_img: File): Observable<any>{
        const formData = new FormData();
        
        formData.append('profile_img', profile_img);

        return this.http.put(`${this.apiUrl}/profile`, formData, { headers: this.getHeaders(true) });        
    }

     updateUserHeaderImage(header_img: File): Observable<any>{
        const formData = new FormData();
        
        formData.append('header_img', header_img);

        return this.http.put(`${this.apiUrl}/profile/header`, formData, { headers: this.getHeaders(true) });        
    }

    updateUserName(name: String): Observable<any>{
        return this.http.put(`${this.apiUrl}/profile/name`, { name },  { headers: this.getHeaders(true) });
    }

    updateUserPass(data: any): Observable<any>{
        return this.http.put(`${this.apiUrl}/profile/cpass`, {
                pass: data.pass,
                npass: data.npass,
                cnpass: data.cnpass
            },
            { headers: this.getHeaders(true) }
        )
    }

    deleteUserProfileImage(): Observable<any>{
        return this.http.delete(`${this.apiUrl}/profile`, {headers: this.getHeaders(true)});
    }

    deleteUserHeaderImage(): Observable<any>{
        return this.http.delete(`${this.apiUrl}/profile/header`, {headers: this.getHeaders(true)});
    }
}