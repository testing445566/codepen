import { NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NzCodeEditorModule } from 'ng-zorro-antd/code-editor';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzSplitterModule } from 'ng-zorro-antd/splitter';
import { NzTabsModule } from 'ng-zorro-antd/tabs';

@Component({
  selector: 'app-custom-layout',
  standalone: true,
  imports: [
    FormsModule,
    NzTabsModule,
    NzCodeEditorModule,
    NzSplitterModule,
    NzDropDownModule,
    NgClass,
  ],
  templateUrl: './custom-layout.component.html',
  styleUrls: ['./custom-layout.component.css'],
})
export class CustomSpliter implements AfterViewInit, OnDestroy {
  @ViewChild('horizontalSpliter')
  horizontalSpliter!: ElementRef<HTMLDivElement>;
  @ViewChild('verticalSpliter') verticalSpliter!: ElementRef<HTMLDivElement>;
  @ViewChild('buttonSvg') buttonSvg!: ElementRef<HTMLButtonElement>;
  @ViewChild('ifream') myIframe!: ElementRef<HTMLIFrameElement>;

  direction: string = 'row';
  childComponentHtml: any;

  htmlCode: string = `<div>Hello, world!</div>`;
  jsCode: string = `console.log('Hello, world!');`;
  cssCode: string = `div { color: blue; }`;

  private isDragging = false;
  private startX = 0;
  private startY = 0;
  private startLeftWidth = 0;
  private startRightWidth = 0;
  private startLeftHeight = 0;
  private startRightHeight = 0;
  private currentDraggingElement = '';
  private currentDraggingHeader: HTMLElement | null = null;
  private clientX = 0;
  private splitterTarget = 0;
  private splitterWidth = 0;

  constructor(private sanitizer: DomSanitizer, private cd: ChangeDetectorRef) {}

  ngAfterViewInit() {
    this.verticalSpliter?.nativeElement.addEventListener(
      'mousedown',
      this.onVerticalMouseDown
    );
    document.querySelectorAll('.horizontal-spliter').forEach((el: any) => {
      el.addEventListener('mousedown', this.onHorizontalMouseDown);
    });
  }

  ngAfterViewChecked(): void {
    this.childComponentHtml = `<html>
      <head><style>${this.cssCode}</style></head>
      <body>
        ${this.htmlCode}
        <script defer>${this.jsCode}<\/script>
      </body>
    </html>`;
    this.loadChildHtmlInIframe();
    this.verticalSpliter?.nativeElement.addEventListener(
      'mousedown',
      this.onVerticalMouseDown
    );
    document.querySelectorAll('.horizontal-spliter').forEach((el: any) => {
      el.addEventListener('mousedown', this.onHorizontalMouseDown);
    });
    if (this.direction === 'column') {
      document.querySelectorAll('.side-spliter').forEach((el: any) => {
        el.addEventListener('mousedown', this.onHorizontalMouseDown);
      });
    }
  }

  onVerticalMouseDown = (event: MouseEvent) => {
    event.preventDefault();
    this.isDragging = true;
    this.currentDraggingElement = 'vertical';
    this.startX = event.clientX;
    this.startY = event.clientY;

    this.disableIframePointerEvents();

    const leftSide = document.querySelector('.left-side') as HTMLElement;
    const rightSide = document.querySelector('.right-side') as HTMLElement;

    if (leftSide && rightSide) {
      this.startLeftWidth = leftSide.offsetWidth;
      this.startRightWidth = rightSide.offsetWidth;
      this.startLeftHeight = leftSide.offsetHeight;
      this.startRightHeight = rightSide.offsetHeight;
    }

    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.onMouseUp);
  };

  onHorizontalMouseDown = (event: MouseEvent) => {
    event.preventDefault();
    this.isDragging = true;
    this.currentDraggingElement = 'horizontal';
    this.startY = event.clientY;
    let target = event.target as HTMLElement;
    let element!: HTMLElement;
    if (this.direction === 'column') {
      element = target;
      this.splitterTarget = event.clientX - target.getBoundingClientRect().left;
      this.splitterWidth = target.offsetWidth;
    } else {
      element = target.closest('.code-editer') as HTMLElement;
      this.splitterWidth = target.offsetHeight;
      this.splitterTarget = event.clientY - target.getBoundingClientRect().top;
    }
    this.currentDraggingHeader = element;
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.onMouseUp);
  };

  onMouseMove = (event: MouseEvent) => {
    if (!this.isDragging) return;

    if (this.currentDraggingElement === 'vertical') {
      this.handleVerticalMouseMove(event);
    } else if (this.currentDraggingElement === 'horizontal') {
      this.handleHorizontalMouseMove(event);
    }
  };

  onMouseUp = () => {
    this.isDragging = false;
    this.currentDraggingElement = '';
    this.currentDraggingHeader = null;
    this.enableIframePointerEvents();
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.onMouseUp);
  };

  handleVerticalMouseMove(event: MouseEvent) {
    const leftSide = document.querySelector('.left-side') as HTMLElement;
    const rightSide = document.querySelector('.right-side') as HTMLElement;

    if (!leftSide || !rightSide) return;

    if (this.direction !== 'column' && this.direction !== 'column-reverse') {
      const deltaX = event.clientX - this.startX;
      let newLeftWidth = this.startLeftWidth + deltaX;
      let newRightWidth = this.startRightWidth - deltaX;
      const minWidth = 200;
      const totalWidth = this.startLeftWidth + this.startRightWidth;

      if (newLeftWidth < minWidth) {
        newLeftWidth = minWidth;
        newRightWidth = totalWidth - minWidth;
      } else if (newRightWidth < minWidth) {
        newRightWidth = minWidth;
        newLeftWidth = totalWidth - minWidth;
      }

      leftSide.style.width = `${newLeftWidth}px`;
      rightSide.style.width = `${newRightWidth}px`;
    } else {
      const deltaY = event.clientY - this.startY;
      let newLeftHeight = this.startLeftHeight + deltaY;
      let newRightHeight = this.startRightHeight - deltaY;
      const minHeight = 100;
      const totalHeight = this.startLeftHeight + this.startRightHeight;

      if (newLeftHeight < minHeight) {
        newLeftHeight = minHeight;
        newRightHeight = totalHeight - minHeight;
      } else if (newRightHeight < minHeight) {
        newRightHeight = minHeight;
        newLeftHeight = totalHeight - minHeight;
      }

      leftSide.style.height = `${newLeftHeight}px`;
      rightSide.style.height = `${newRightHeight}px`;
    }
  }

  handleHorizontalMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    if (!this.currentDraggingHeader) return;
    if (this.direction !== 'column') {
      let prev = this.currentDraggingHeader
        .previousElementSibling as HTMLElement;
      let next = this.currentDraggingHeader as HTMLElement;
      let target = this.splitterTarget;

      if (!prev || !next) return;
      const clientX = event.clientY;
      if (prev.offsetHeight < 40 && this.clientX > clientX) {
        const prevElement = prev.previousElementSibling as HTMLElement;
        if (prevElement) {
          prev = prevElement;
        }
        target = this.splitterTarget +  this.splitterWidth;
      }
      if (next.offsetHeight < 40 && this.clientX < clientX) {
        const nextElement = next.nextElementSibling as HTMLElement;
        if (nextElement) {
          next = nextElement;
        }
        target = this.splitterTarget;
      }
      const prevGetLeft = prev.getBoundingClientRect().top;
      const nextGetLeft = next.getBoundingClientRect();
      const newPrevWidth = clientX - prev.getBoundingClientRect().top - target;
      const totalWidth = prev.offsetHeight + next.offsetHeight;
      const newNextWidth = totalWidth - newPrevWidth;
      console.log(nextGetLeft.bottom - nextGetLeft.top, clientX);
      prev.style.height = `${prevGetLeft >= clientX ? 0 : newPrevWidth}px`;
      next.style.height = `${newNextWidth}px`;
      this.clientX = event.clientX;
    } else {
      let prev = this.currentDraggingHeader
        .previousElementSibling as HTMLElement;
      let next = this.currentDraggingHeader.nextElementSibling as HTMLElement;
      let target = this.splitterTarget;
      if (!prev || !next) return;
      const clientX = event.clientX;
      if (prev.offsetWidth <= 0 && this.clientX > clientX) {
        const prevElement = (prev.previousElementSibling as HTMLElement)
          ?.previousElementSibling as HTMLElement;
        if (prevElement) {
          prev = prevElement;
        }
        target = this.splitterTarget + this.splitterWidth;
      }
      if (next.offsetWidth <= 0 && this.clientX < clientX) {
        const nextElement = (next.nextElementSibling as HTMLElement)
          ?.nextElementSibling as HTMLElement;
        if (nextElement) {
          next = nextElement;
        }
        target = this.splitterTarget;
      }
      const prevGetLeft = prev.getBoundingClientRect().left;
      const nextGetLeft = next.getBoundingClientRect();
      const newPrevWidth = clientX - prev.getBoundingClientRect().left - target;
      const totalWidth = prev.offsetWidth + next.offsetWidth;
      const newNextWidth = totalWidth - newPrevWidth;
      console.log(nextGetLeft.right - nextGetLeft.left, clientX);
      prev.style.width = `${prevGetLeft >= clientX ? 0 : newPrevWidth}px`;
      next.style.width = `${newNextWidth}px`;
      this.clientX = event.clientX;
    }
  }

  loadChildHtmlInIframe(): void {
    const iframe = this.myIframe.nativeElement;
    const iframeDoc = iframe.contentDocument;

    if (iframeDoc) {
      const sanitized: SafeHtml | any = this.sanitizer.bypassSecurityTrustHtml(
        this.childComponentHtml
      );
      iframeDoc.open();
      iframeDoc.write(sanitized['changingThisBreaksApplicationSecurity']);
      iframeDoc.close();
    } else {
      console.error('Could not access iframe document.');
    }
  }

  changeDirection(direction: string): void {
    this.direction = direction;

    const deg =
      direction === 'row-reverse' ? '-90' : direction === 'row' ? '90' : '0';

    this.buttonSvg.nativeElement.style.transition = 'all 0.25s';
    this.buttonSvg.nativeElement.style.rotate = `${deg}deg`;
    document.body.style.setProperty('--direction', direction);
    this.cd.detectChanges();
  }

  disableIframePointerEvents(): void {
    if (this.myIframe?.nativeElement) {
      this.myIframe.nativeElement.style.pointerEvents = 'none';
    }
  }

  enableIframePointerEvents(): void {
    if (this.myIframe?.nativeElement) {
      this.myIframe.nativeElement.style.pointerEvents = 'auto';
    }
  }

  ngOnDestroy(): void {
    this.verticalSpliter?.nativeElement.removeEventListener(
      'mousedown',
      this.onVerticalMouseDown
    );
    document.querySelectorAll('.horizontal-spliter').forEach((el: any) => {
      el.removeEventListener('mousedown', this.onHorizontalMouseDown);
    });
    document.querySelectorAll('.side-spliter')?.forEach((el: any) => {
      el.addEventListener('mousedown', this.onHorizontalMouseDown);
    });
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.onMouseUp);
  }
}
