import {Component} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzSplitterModule } from 'ng-zorro-antd/splitter';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { CustomSpliter } from './custom-spliter/custom-spliter';
@Component({
  selector: 'app-root',
  imports: [
    FormsModule,
    NzButtonModule,
    NzFlexModule,
    NzSplitterModule,
    NzSwitchModule,
    NzDropDownModule,
    CustomSpliter,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  title = 'app';
}
