import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core'
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal'
// import { ApiService } from "../../_services/api.service";
import { NzMessageService } from 'ng-zorro-antd/message'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
// import Fuse from "fuse.js";
// import { Helpers } from "src/app/_services/helpers";
import { Router, ActivatedRoute } from '@angular/router'
import {
  NzTableFilterFn,
  NzTableFilterList,
  NzTableSortFn,
  NzTableSortOrder,
} from 'ng-zorro-antd/table'
import { setTokenSourceMapRange } from 'typescript'
import Editor from '@toast-ui/editor'

interface tagItem {
  TagCode: string
  TagName: string
  TagDescription: string
  CreateDate: string
  UpdateDate: string
  TransactionTypeCode: string
  [key: string]: string | number
}
interface templateItem {
  TemplateCode: string
  TemplateName: string
  TemplateDescription: string
  CreateDate: string
  UpdateDate: string
  Content: string
  SUBJECT: string
  Footer: string
  Header: string
  [key: string]: string | number
}
interface ColumnItem {
  name: string
  sortOrder: NzTableSortOrder | null
  sortFn: NzTableSortFn | null
  sortDirections: NzTableSortOrder[]
}
@Component({
  standalone: false,
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent implements OnInit {
  @ViewChild('content_field') content_field: ElementRef
  // tagColumns: ColumnItem[] = [
  //   {
  //     name: "Code",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) =>
  //       a.TagCode.localeCompare(b.TagCode),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Name",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) =>
  //       a.TagName.localeCompare(b.TagName),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Description",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) =>
  //       a.TagDescription.localeCompare(b.TagDescription),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Date Transaction",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) =>
  //       a.CreateDate.localeCompare(b.CreateDate),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Date Updated",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) => a.UpdateDate.localeCompare(b.UpdateDate),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Type",
  //     sortOrder: null,
  //     sortFn: (a: tagItem, b: tagItem) => a.TransactionTypeCode.localeCompare(b.TransactionTypeCode),
  //     sortDirections: ["ascend", "descend", null]
  //   }
  // ];
  // templateColumns: ColumnItem[] = [
  //   {
  //     name: "Code",
  //     sortOrder: null,
  //     sortFn: (a: templateItem, b: templateItem) =>
  //       a.TemplateCode.localeCompare(b.TemplateCode),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Name",
  //     sortOrder: null,
  //     sortFn: (a: templateItem, b: templateItem) =>
  //       a.TemplateName.localeCompare(b.TemplateName),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Description",
  //     sortOrder: null,
  //     sortFn: (a: templateItem, b: templateItem) =>
  //       a.TemplateDescription.localeCompare(b.TemplateDescription),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Date Transaction",
  //     sortOrder: null,
  //     sortFn: (a: templateItem, b: templateItem) =>
  //       a.CreateDate.localeCompare(b.CreateDate),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  //   {
  //     name: "Date Updated",
  //     sortOrder: null,
  //     sortFn: (a: templateItem, b: templateItem) =>
  //       a.UpdateDate.localeCompare(b.UpdateDate),
  //     sortDirections: ["ascend", "descend", null]
  //   },
  // ];

  // MyModules: any[] = [];
  // confirmModal?: NzModalRef;
  // group_fg!: FormGroup;
  // template_fg!: FormGroup;
  // tag_fg!: FormGroup;
  addTag = false
  addTemplate = false
  // addGroup = false;
  // passwordVisible = false;
  // password?: string;
  // Modules: any[];
  // tblTagsList: any = [];
  // tblTemplateList: any = [];
  // filteredTags: any = [];
  // filteredTemplates: any = [];
  // filteredGroups: any = [];
  // tag_keyword: any;
  // template_keyword: any;
  // group_keyword: any;
  // loading = true;
  // group_form: any = [];
  // template_form: any = [];
  // tag_form: any = [];
  // isEdit = false;
  // @Input() ModulePermission: any = "";
  // @Input() EditModulePermission: any[] = [];
  // readCheck: boolean;
  // editCheck: boolean;
  // addCheck: boolean;
  // deleteCheck: boolean;
  // caretPos: number = 0;
  isEditEmailVisible = false
  isEditSmsVisible = false
  email_editor: any
  sms_editor: any

  constructor(
    private router: Router,
    private modal: NzModalService,
    // private api: ApiService,
    private msg: NzMessageService,
    private fb: FormBuilder, // public helpers: Helpers
  ) {}

  editEmail(): void {
    this.isEditEmailVisible = true
    setTimeout(() => {
      this.email_editor = new Editor({
        el: document.querySelector('#email_editor'),
        initialEditType: 'wysiwyg',
        hideModeSwitch: true,
        usageStatistics: false,
        toolbarItems: [
          'show/hide',
          'bold',
          'italic',
          'underline',
          'strike',
          'ul',
          'ol',
          'indent',
          'outdent',
          'link',
          'hr',
        ],
      })
    }, 500)
  }

  editSms(): void {
    this.isEditSmsVisible = true
  }

  addNewTags(): void {
    this.addTag = true
  }

  addNewTemplate(): void {
    this.addTemplate = true
  }

  // submitTagForm(): void {
  //   for (const i in this.tag_fg.controls) {
  //     this.tag_fg.controls[i].markAsDirty();
  //     this.tag_fg.controls[i].updateValueAndValidity();
  //   }
  //   this.saveTag();
  // }
  // submitTemplateForm(): void {
  //   for (const i in this.template_fg.controls) {
  //     this.template_fg.controls[i].markAsDirty();
  //     this.template_fg.controls[i].updateValueAndValidity();
  //   }
  //   this.saveTemplate();
  // }
  ngOnInit(): void {
    // this.tag_fg = this.fb.group({
    //   code: ["", [Validators.required]],
    //   name: ["", [Validators.required]],
    //   description: ["", [Validators.required]]
    // });
    // this.template_fg = this.fb.group({
    //   code: ["", [Validators.required]],
    //   name: ["", [Validators.required]],
    //   description: ["", [Validators.required]],
    //   content: [""],
    //   subject: [""],
    //   footer: [""],
    //   header: [""],
    // });
    // this.changeTable("Tags");
  }
  ngAfterContentInit() {
    // if (!this.helpers.hasMenuAccessTo("Users")) {
    //   this.msg.create("error", "You don't have access to this module");
    //   this.router.navigate([""]);
    // }
  }
  // addNewTags(data?, isEdit?): void {
  //   console.log(data);
  //   this.tag_form = [];
  //   this.isEdit = false;
  //   if (isEdit == 1) {
  //     this.tag_form = data;
  //     this.isEdit = true;
  //   }
  //   this.addTag = true;
  //   this.templateList();
  // }

  // addNewTemplate(data?, isEdit?): void {
  //   this.tagList();
  //   this.template_form = [];
  //   this.MyModules = [];
  //   this.isEdit = false;
  //   if (isEdit == 1) {
  //     this.template_form = data;
  //     this.isEdit = true;
  //   }
  //   this.addTemplate = true;
  // }

  handleOk(): void {
    // this.addTag = false;
    // this.addTemplate = false;
    // this.addGroup = false;
    this.isEditEmailVisible = false
    this.isEditSmsVisible = false
  }

  handleCancel(): void {
    this.addTag = false
    // this.addTemplate = false;
    // this.addGroup = false;
    this.isEditEmailVisible = false
    this.isEditSmsVisible = false
  }

  // changeTable(desc) {
  //   if (desc == "Tags") {
  //     this.tagList();
  //   } else {
  //     this.templateList();
  //   }
  // }

  // getCaretPos(oField) {
  //   if (oField.selectionStart || oField.selectionStart == '0') {
  //     this.caretPos = oField.selectionStart;
  //   }
  // }
  // focusEndPos(oField,ctr) {
  //   if(this.caretPos || this.caretPos==0) {
  //     oField.nativeElement.focus();
  //     oField.nativeElement.selectionEnd= this.caretPos+ctr;
  //   }
  // }
  // selectTag(selected){
  //   let ctr = selected?selected.length:0;
  //   let x = this.template_form.Content;
  //   this.template_form.Content = x.slice(0, this.caretPos) + selected + x.slice(this.caretPos);
  //   // this.focusEndPos(this.content_field,ctr);
  //   this.content_field.nativeElement.focus();
  // }
  // tagList() {
  //   this.api.tagList().subscribe(async (data: any) => {
  //     this.tblTagsList = data.Data;
  //     this.filteredTags = this.tblTagsList;
  //   });
  // }
  // templateList() {
  //   this.api.templateList({"TransactionType":""}).subscribe(async (data: any) => {
  //     this.tblTemplateList = data.Data;
  //     this.filteredTemplates = this.tblTemplateList;
  //     this.MyModules = [];
  //   });
  // }

  // saveTag() {
  //   this.tag_form.Id = this.tag_form.TagId;
  //   this.tag_form.Code = this.tag_form.TagCode;
  //   this.tag_form.Name = this.tag_form.TagName;
  //   this.tag_form.Description = this.tag_form.TagDescription;

  //   if (this.isEdit == true) {
  //     this.api.updateTag(this.tag_form).subscribe(
  //       async (data: any) => {
  //         this.msg.create("success", data.message);
  //         this.tagList();
  //         this.addTag = false;
  //       },
  //       err => {
  //         this.msg.create("error", err.error.message);
  //       }
  //     );
  //   } else {
  //     this.api.createTag(this.tag_form).subscribe(
  //       async (data: any) => {
  //         this.msg.create("success", data.message);
  //         this.tagList();
  //         this.addTag = false;
  //       },
  //       err => {
  //         this.msg.create("error", err.error.message);
  //       }
  //     );
  //   }
  // }

  // saveTemplate() {

  //   this.template_form.Id = this.template_form.TemplateId;
  //   this.template_form.Code = this.template_form.TemplateCode;
  //   this.template_form.Name = this.template_form.TemplateName;
  //   this.template_form.Description = this.template_form.TemplateDescription;
  //   this.template_form.Subject = this.template_form.SUBJECT;

  //   if (this.isEdit == true) {
  //     this.template_form.ModulePermission = this.ModulePermission;
  //     this.api.updateTemplate(this.template_form).subscribe(
  //       async (data: any) => {
  //         this.msg.create("success", data.message);
  //         this.templateList();
  //         this.addTemplate = false;
  //       },
  //       err => {
  //         this.msg.create("error", err.error.message);
  //       }
  //     );
  //   } else {
  //     if (this.template_form) {
  //       this.template_form.ModulePermission = this.ModulePermission;
  //       this.api.createTemplate(this.template_form).subscribe(
  //         async (data: any) => {
  //           this.msg.create("success", data.message);
  //           this.templateList();
  //           this.addTemplate = false;
  //         },
  //         err => {
  //           this.msg.create("error", err.error.message);
  //         }
  //       );
  //     }
  //   }
  // }

  // tagShowConfirm(id): void {
  //   this.confirmModal = this.modal.confirm({
  //     nzTitle: "Please confirm",
  //     nzContent: "Do you want to delete this tag?",
  //     nzOkText: "Confirm",
  //     nzCancelText: "Cancel",
  //     nzIconType: "question-circle",

  //     nzOnOk: () => {
  //       this.deleteTag(id);
  //     }
  //   });
  // }
  // deleteTag(id) {
  //   this.api
  //     .deleteTag({
  //       TagId: id
  //     })
  //     .subscribe(
  //       async (data: any) => {
  //         this.msg.create("success", data.message);
  //         this.tagList();
  //       },
  //       err => {
  //         this.msg.create("error", err.error.message);
  //       }
  //     );
  // }
  // templateShowConfirm(id): void {
  //   this.confirmModal = this.modal.confirm({
  //     nzTitle: "Please confirm",
  //     nzContent: "Do you want to delete this template?",
  //     nzOkText: "Confirm",
  //     nzCancelText: "Cancel",
  //     nzIconType: "question-circle",

  //     nzOnOk: () => {
  //       this.deleteTemplate(id);
  //     }
  //   });
  // }
  // deleteTemplate(id) {
  //   this.api
  //     .deleteTemplate({
  //       Id: id
  //     })
  //     .subscribe(
  //       async (data: any) => {
  //         this.msg.create("success", data.message);
  //         this.templateList();
  //       },
  //       err => {
  //         this.msg.create("error", err.error.message);
  //       }
  //     );
  // }
  // _filterTags() {
  //   const options = {
  //     tokenize: true,
  //     threshold: 0.1,
  //     location: 0,
  //     distance: 300,
  //     maxPatternLength: 32,
  //     minMatchCharLength: 1,
  //     keys: [
  //       "TagCode",
  //       "TagName",
  //       "TagDescription",
  //       "CreateDate",
  //       "UpdateDate",
  //       "TransactionTypeCode",
  //     ]
  //   };
  //   const lists = this.tblTagsList;
  //   const fuse = new Fuse(lists, options);
  //   this.filteredTags = this.tag_keyword
  //     ? fuse.search(this.tag_keyword).map(item => {
  //         return item.item;
  //       })
  //     : lists;
  // }
  // _filterTemplates() {
  //   const options = {
  //     tokenize: true,
  //     threshold: 0.1,
  //     location: 0,
  //     distance: 300,
  //     maxPatternLength: 32,
  //     minMatchCharLength: 1,
  //     keys: [
  //       "TemplateCode",
  //       "TemplateName",
  //       "TemplateDescription",
  //       "CreateDate",
  //       "UpdateDate",
  //       "Content",
  //       "SUBJECT",
  //       "Footer",
  //       "Header"
  //     ]
  //   };
  //   const lists = this.tblTemplateList;
  //   const fuse = new Fuse(lists, options);
  //   this.filteredTemplates = this.template_keyword
  //     ? fuse.search(this.template_keyword).map(item => {
  //         return item.item;
  //       })
  //     : lists;
  // }
}
